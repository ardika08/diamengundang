<?php

namespace App\Services;

use App\Models\Lead;
use App\Models\LeadMessageLog;
use App\Models\SiteSetting;
use Illuminate\Support\Carbon;

/**
 * PRD §6.2: customer + admin WhatsApp per lead. Each channel is logged separately with the StarSender response;
 * any failure sets the lead to `gagal_kirim`; a successful resend sets it back to `baru`.
 */
class LeadMessenger
{
    public function __construct(private StarSender $sender) {}

    /** First attempt for both channels (called from the queued job after the lead is saved). */
    public function sendInitial(Lead $lead): void
    {
        $ok = true;
        foreach (['pelanggan', 'admin'] as $channel) {
            $ok = $this->attempt($lead, $channel, 1) && $ok;
        }
        if (! $ok) {
            $lead->update(['status' => 'gagal_kirim']);
        }
    }

    /**
     * Re-sends only the channels whose latest attempt failed.
     *
     * @return array{ok: bool, detail: string|null}
     */
    public function resend(Lead $lead): array
    {
        $failed = $lead->failedChannels();
        $ok = true;
        $detail = null;
        foreach ($failed as $last) {
            if (! $this->attempt($lead, $last->channel, $last->attempt + 1, $reason)) {
                $ok = false;
                $detail ??= $reason;
            }
        }
        if ($ok) {
            $lead->update(['status' => 'baru']);
        }

        return ['ok' => $ok, 'detail' => $detail];
    }

    private function attempt(Lead $lead, string $channel, int $attempt, ?string &$reason = null): bool
    {
        $settings = SiteSetting::current();
        $to = $channel === 'pelanggan' ? $lead->whatsapp : $settings->lead_recipient_whatsapp;
        $body = $channel === 'pelanggan' ? self::customerMessage($lead) : self::adminMessage($lead);

        $result = $this->sender->sendText($to, $body);
        LeadMessageLog::query()->create([
            'lead_id' => $lead->id,
            'channel' => $channel,
            'status' => $result['ok'] ? 'terkirim' : 'gagal',
            'detail' => mb_substr($result['detail'], 0, 1000),
            'attempt' => $attempt,
        ]);
        $reason = $result['detail'];

        return $result['ok'];
    }

    /** Exact copy from PRD §6.2 "Pesan Pelanggan" (owner wording 23 Dec 2026: greeting on its own line, then a blank line). */
    public static function customerMessage(Lead $lead): string
    {
        return "Halo {$lead->name},\n\nTerima kasih telah menghubungi kami. silahkan beritahu kami apa yang bisa dibantu untuk layanan Undangan Website & Bukutamu Digital.";
    }

    /** PRD §6.2 "Pesan Admin": name, number, event date, city, source, submit time (WIB). */
    public static function adminMessage(Lead $lead): string
    {
        $tz = config('diamengundang.timezone');
        $dash = '-';
        $lines = [
            $lead->origin === 'booking' ? '*Booking slot baru* (diamengundang.id/booking)' : '*Lead baru* dari form diamengundang.id',
            '',
            "Nama: {$lead->name}",
            "WhatsApp: {$lead->whatsapp}",
            'Tanggal acara: '.($lead->event_date ? Carbon::parse($lead->event_date)->locale('id')->translatedFormat('l, j F Y') : $dash),
            'Kota: '.($lead->city ?: $dash),
        ];
        if ($lead->origin === 'booking') {
            $lines[] = 'Tema: '.($lead->theme ?: $dash);
        } else {
            $source = Lead::SOURCES[$lead->source] ?? ($lead->source ?: $dash);
            $lines[] = 'Sumber: '.$source.($lead->source === 'lainnya' && $lead->source_other ? " ({$lead->source_other})" : '');
        }
        $lines[] = 'Masuk: '.$lead->created_at->copy()->setTimezone($tz)->locale('id')->translatedFormat('j F Y, H.i').' WIB';

        return implode("\n", $lines);
    }
}
