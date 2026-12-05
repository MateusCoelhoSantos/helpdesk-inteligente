<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Ticket;
use Laravel\Sanctum\Sanctum;
use Illuminate\Foundation\Testing\RefreshDatabase;

class ApiDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_access_dashboard_metrics()
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->getJson(
            '/api/v1/dashboard'
        );

        $response
            ->assertStatus(200)
            ->assertJsonStructure([
                'total_tickets',
                'open_tickets',
                'in_progress_tickets',
                'waiting_tickets',
                'resolved_tickets',
                'critical_tickets',
            ]);
    }

    public function test_dashboard_returns_breakdowns_daily_series_and_resolution(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $owner = User::factory()->create();

        // Resolvido em 1h (dentro do SLA) e outro em 10h (fora).
        Ticket::create([
            'title' => 'A', 'description' => 'a', 'category' => 'network',
            'priority' => 'critical', 'status' => 'resolved', 'user_id' => $owner->id,
            'resolved_at' => now(),
        ])->forceFill(['created_at' => now()->subHour()])->save();

        Ticket::create([
            'title' => 'B', 'description' => 'b', 'category' => 'software',
            'priority' => 'low', 'status' => 'resolved', 'user_id' => $owner->id,
            'resolved_at' => now(),
        ])->forceFill(['created_at' => now()->subHours(10)])->save();

        Ticket::create([
            'title' => 'C', 'description' => 'c', 'category' => 'software',
            'priority' => 'low', 'status' => 'open', 'user_id' => $owner->id,
        ]);

        $json = $this->getJson('/api/v1/dashboard?days=7')
            ->assertOk()
            ->assertJsonPath('by_category.software', 2)
            ->assertJsonPath('by_category.network', 1)
            ->assertJsonPath('by_priority.low', 2)
            ->assertJsonPath('days', 7)
            ->assertJsonPath('resolution.resolved_count', 2)
            ->assertJsonPath('resolution.sla_percent', 50)
            ->json();

        $this->assertCount(7, $json['daily']);
        $this->assertSame(now()->format('Y-m-d'), collect($json['daily'])->last()['date']);
        $this->assertSame(3, collect($json['daily'])->sum('created'));
        $this->assertSame(2, collect($json['daily'])->sum('resolved'));
    }

    public function test_dashboard_ignores_unsupported_period(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/v1/dashboard?days=5')
            ->assertOk()
            ->assertJsonPath('days', 14);
    }
}
