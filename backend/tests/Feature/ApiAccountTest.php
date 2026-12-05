<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Auth\Notifications\ResetPassword;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiAccountTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_and_gets_a_token(): void
    {
        $this->postJson('/api/v1/register', [
            'name' => 'Ana Lima',
            'email' => 'ana@example.com',
            'password' => 'senha-segura',
            'password_confirmation' => 'senha-segura',
        ])
            ->assertCreated()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email']])
            ->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', ['email' => 'ana@example.com']);
    }

    public function test_register_ignores_role_sent_by_the_client(): void
    {
        $this->postJson('/api/v1/register', [
            'name' => 'Intruso',
            'email' => 'intruso@example.com',
            'role' => 'admin',
            'password' => 'senha-segura',
            'password_confirmation' => 'senha-segura',
        ])->assertCreated();

        $this->assertSame(
            'user',
            User::where('email', 'intruso@example.com')->value('role')
        );
    }

    public function test_register_rejects_duplicate_email_and_weak_password(): void
    {
        User::factory()->create(['email' => 'ana@example.com']);

        $this->postJson('/api/v1/register', [
            'name' => 'Ana',
            'email' => 'ana@example.com',
            'password' => '123',
            'password_confirmation' => '123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_forgot_password_answers_the_same_for_unknown_email(): void
    {
        Notification::fake();

        $known = User::factory()->create();

        $a = $this->postJson('/api/v1/forgot-password', ['email' => $known->email]);
        $b = $this->postJson('/api/v1/forgot-password', ['email' => 'ninguem@example.com']);

        $a->assertOk();
        $b->assertOk();
        $this->assertSame($a->json('message'), $b->json('message'));

        Notification::assertSentTo($known, ResetPassword::class);
        Notification::assertCount(1);
    }

    public function test_reset_link_points_to_the_react_front(): void
    {
        Notification::fake();

        $user = User::factory()->create();
        $this->postJson('/api/v1/forgot-password', ['email' => $user->email]);

        Notification::assertSentTo($user, ResetPassword::class, function ($n) use ($user) {
            $url = $n->toMail($user)->actionUrl;

            return str_starts_with($url, config('app.frontend_url') . '/redefinir-senha?token=')
                && str_contains($url, urlencode($user->email));
        });
    }

    public function test_user_can_reset_password_with_a_valid_token(): void
    {
        $user = User::factory()->create();
        $user->createToken('antigo');
        $token = Password::createToken($user);

        $this->postJson('/api/v1/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'nova-senha-123',
            'password_confirmation' => 'nova-senha-123',
        ])->assertOk();

        $this->assertTrue(Hash::check('nova-senha-123', $user->fresh()->password));
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_reset_password_rejects_invalid_token(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/v1/reset-password', [
            'token' => 'token-falso',
            'email' => $user->email,
            'password' => 'nova-senha-123',
            'password_confirmation' => 'nova-senha-123',
        ])->assertUnprocessable();
    }

    public function test_user_can_update_profile(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/v1/profile', [
            'name' => 'Novo Nome',
            'email' => 'novo@example.com',
        ])->assertOk()->assertJsonPath('user.name', 'Novo Nome');

        $this->assertSame('novo@example.com', $user->fresh()->email);
    }

    public function test_profile_email_must_be_unique_but_may_stay_the_same(): void
    {
        $other = User::factory()->create();
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/v1/profile', [
            'name' => 'X',
            'email' => $other->email,
        ])->assertUnprocessable()->assertJsonValidationErrors('email');

        $this->putJson('/api/v1/profile', [
            'name' => 'X',
            'email' => $user->email,
        ])->assertOk();
    }

    public function test_user_can_change_password_only_with_the_current_one(): void
    {
        $user = User::factory()->create(['password' => 'senha-antiga']);
        Sanctum::actingAs($user);

        $this->putJson('/api/v1/profile/password', [
            'current_password' => 'errada',
            'password' => 'senha-nova-123',
            'password_confirmation' => 'senha-nova-123',
        ])->assertUnprocessable()->assertJsonValidationErrors('current_password');

        $this->putJson('/api/v1/profile/password', [
            'current_password' => 'senha-antiga',
            'password' => 'senha-nova-123',
            'password_confirmation' => 'senha-nova-123',
        ])->assertOk();

        $this->assertTrue(Hash::check('senha-nova-123', $user->fresh()->password));
    }

    public function test_guest_cannot_touch_profile(): void
    {
        $this->putJson('/api/v1/profile', ['name' => 'X', 'email' => 'x@example.com'])
            ->assertUnauthorized();
    }
}
