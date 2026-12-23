<?php

namespace App\Jobs;

use App\Models\Lead;
use App\Services\LeadMessenger;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Queued after the lead is saved, so the visitor never waits on StarSender (PRD §6.2). */
class SendLeadMessages implements ShouldQueue
{
    use Queueable;

    /** No automatic retries: a retry could message the customer twice. Failures are resent by the admin. */
    public int $tries = 1;

    public function __construct(public int $leadId) {}

    public function handle(LeadMessenger $messenger): void
    {
        $lead = Lead::query()->find($this->leadId);
        if ($lead && ! $lead->messages()->exists()) {
            $messenger->sendInitial($lead);
        }
    }

    /** Worker crash/timeout: make the lead visible as `gagal_kirim` instead of silently `baru`. */
    public function failed(): void
    {
        $lead = Lead::query()->find($this->leadId);
        if (! $lead) {
            return;
        }
        // Log a failed attempt for every channel that has none, so "Kirim ulang" has something to resend.
        foreach (['pelanggan', 'admin'] as $channel) {
            if (! $lead->messages()->where('channel', $channel)->exists()) {
                $lead->messages()->create(['channel' => $channel, 'status' => 'gagal', 'attempt' => 1, 'detail' => 'Pengiriman tidak selesai (proses antrean berhenti).']);
            }
        }
        $lead->update(['status' => 'gagal_kirim']);
    }
}
