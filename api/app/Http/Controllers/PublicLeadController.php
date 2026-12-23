<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLeadRequest;
use App\Jobs\SendLeadMessages;
use App\Models\BookingFeedItem;
use App\Models\Lead;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** POST /api/leads: saves the lead first, then queues the StarSender messages (PRD §6.2). */
class PublicLeadController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        // Honeypot: answer like a success, store nothing, send nothing.
        if (trim((string) $request->input('website', '')) !== '') {
            return response()->json(['ok' => true], 201);
        }

        $data = app(StoreLeadRequest::class)->validated();

        $lead = Lead::query()->create([
            'name' => $data['name'],
            'whatsapp' => $data['whatsapp'],
            'event_date' => $data['eventDate'] ?? null,
            'city' => $data['city'] ?? null,
            'source' => $data['source'] ?? null,
            'source_other' => $data['sourceOther'] ?? null,
            'origin' => $request->input('origin') === 'booking' ? 'booking' : 'landing',
            'theme' => $data['theme'] ?? null,
            'status' => 'baru',
        ]);

        // /booking: also a "Booking terbaru" entry, hidden until the admin records the customer's consent.
        if ($lead->origin === 'booking') {
            BookingFeedItem::query()->create([
                'name' => mb_substr($lead->name, 0, 40), 'event_date' => $lead->event_date, 'booked_at' => $lead->created_at,
                'source' => 'form', 'consent' => false, 'lead_id' => $lead->id,
            ]);
        }

        SendLeadMessages::dispatch($lead->id)->afterCommit();

        return response()->json(['ok' => true], 201);
    }
}
