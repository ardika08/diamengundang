<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * StarSender "Kirim Pesan" (https://docs.starsender.online/docs/message-api/kirim-pesan):
 * POST {url} with header `Authorization: <device API key>`, JSON { messageType: 'text', to, body }.
 * Success = 2xx and `success: true`. The key lives in .env only (PRD §9.7).
 */
class StarSender
{
    /** @return array{ok: bool, detail: string} */
    public function sendText(string $to, string $body): array
    {
        $key = (string) config('services.starsender.key');
        if ($key === '') {
            return ['ok' => false, 'detail' => 'STARSENDER_API_KEY belum diatur di server.'];
        }

        try {
            $res = Http::withHeaders(['Authorization' => $key])
                ->acceptJson()
                ->timeout((int) config('services.starsender.timeout', 15))
                ->post((string) config('services.starsender.url'), [
                    'messageType' => 'text',
                    'to' => $to,
                    'body' => $body,
                ]);
        } catch (Throwable $e) {
            Log::warning('StarSender request failed', ['error' => $e->getMessage()]);

            return ['ok' => false, 'detail' => 'Tidak bisa terhubung ke StarSender: '.mb_strimwidth($e->getMessage(), 0, 200, '…')];
        }

        $message = trim((string) ($res->json('message') ?? ''));
        if ($res->successful() && $res->json('success') === true) {
            return ['ok' => true, 'detail' => $message !== '' ? $message : 'Terkirim'];
        }

        $detail = $message !== '' ? $message : mb_strimwidth(trim($res->body()), 0, 200, '…');

        return ['ok' => false, 'detail' => "HTTP {$res->status()}".($detail !== '' ? ": {$detail}" : '')];
    }
}
