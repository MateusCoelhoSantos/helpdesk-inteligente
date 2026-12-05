<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    /** Meta de SLA: resolver em até 4 horas (mesma regra de Ticket::sla_label). */
    private const SLA_MINUTES = 240;

    public function index(Request $request)
    {
        $days = in_array((int) $request->query('days'), [7, 14, 30, 90], true)
            ? (int) $request->query('days')
            : 14;

        $counts = fn (string $column) => Ticket::query()
            ->selectRaw("{$column} as grp, count(*) as total")
            ->groupBy($column)
            ->pluck('total', 'grp')
            ->map(fn ($total) => (int) $total);

        $byStatus = $counts('status');
        $byPriority = $counts('priority');
        $byCategory = $counts('category');

        return response()->json([

            'total_tickets' => Ticket::count(),

            'open_tickets' => $byStatus->get('open', 0),

            'in_progress_tickets' => $byStatus->get('in_progress', 0),

            'waiting_tickets' => $byStatus->get('waiting', 0),

            'resolved_tickets' => $byStatus->get('resolved', 0),

            'critical_tickets' => $byPriority->get('critical', 0),

            'by_priority' => [
                'low' => $byPriority->get('low', 0),
                'medium' => $byPriority->get('medium', 0),
                'high' => $byPriority->get('high', 0),
                'critical' => $byPriority->get('critical', 0),
            ],

            'by_category' => [
                'hardware' => $byCategory->get('hardware', 0),
                'software' => $byCategory->get('software', 0),
                'network' => $byCategory->get('network', 0),
                'access' => $byCategory->get('access', 0),
                'other' => $byCategory->get('other', 0)
                    + $byCategory->get('', 0),
            ],

            'days' => $days,

            'daily' => $this->daily($days),

            'resolution' => $this->resolution($days),

        ]);
    }

    /**
     * Chamados abertos e resolvidos por dia nos últimos $days dias,
     * incluindo dias sem movimento (valor 0), para o gráfico não "pular" datas.
     */
    private function daily(int $days): array
    {
        $start = Carbon::today()->subDays($days - 1);

        $created = Ticket::where('created_at', '>=', $start)
            ->pluck('created_at')
            ->countBy(fn ($date) => $date->format('Y-m-d'));

        $resolved = Ticket::whereNotNull('resolved_at')
            ->where('resolved_at', '>=', $start)
            ->pluck('resolved_at')
            ->countBy(fn ($date) => $date->format('Y-m-d'));

        return collect(range(0, $days - 1))
            ->map(function ($offset) use ($start, $created, $resolved) {
                $date = $start->copy()->addDays($offset)->format('Y-m-d');

                return [
                    'date' => $date,
                    'created' => $created->get($date, 0),
                    'resolved' => $resolved->get($date, 0),
                ];
            })
            ->all();
    }

    /**
     * Tempo médio até resolver e % dentro do SLA, considerando os chamados
     * resolvidos no período.
     */
    private function resolution(int $days): array
    {
        $rows = Ticket::whereNotNull('resolved_at')
            ->where('resolved_at', '>=', Carbon::today()->subDays($days - 1))
            ->get(['created_at', 'resolved_at']);

        if ($rows->isEmpty()) {
            return [
                'resolved_count' => 0,
                'average_minutes' => null,
                'sla_percent' => null,
            ];
        }

        $minutes = $rows->map(
            fn ($ticket) => $ticket->created_at->diffInMinutes($ticket->resolved_at, true)
        );

        return [
            'resolved_count' => $rows->count(),
            'average_minutes' => (int) round($minutes->avg()),
            'sla_percent' => (int) round(
                $minutes->filter(fn ($m) => $m <= self::SLA_MINUTES)->count()
                / $rows->count() * 100
            ),
        ];
    }
}
