<?php

namespace App\Http\Requests;

use App\Models\Lead;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

/**
 * Public lead form (PRD §6.1) and /booking form (`origin: booking`, only name + WhatsApp required).
 * Mirrors web/src/lib/lead.ts so server and browser agree.
 */
class StoreLeadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $collapse = fn ($v) => is_string($v) ? trim(preg_replace('/\s+/u', ' ', $v) ?? '') : $v;
        $wa = is_string($this->input('whatsapp')) ? preg_replace('/[\s\-().]/', '', trim($this->input('whatsapp'))) : $this->input('whatsapp');
        if (is_string($wa) && str_starts_with($wa, '+62')) {
            $wa = '0'.substr($wa, 3);
        } elseif (is_string($wa) && str_starts_with($wa, '62')) {
            $wa = '0'.substr($wa, 2);
        }
        $origin = $this->input('origin') === 'booking' ? 'booking' : 'landing';
        $source = $collapse($this->input('source'));

        $this->merge([
            'origin' => $origin,
            'name' => $collapse($this->input('name')),
            'whatsapp' => $wa,
            'eventDate' => $collapse($this->input('eventDate')) ?: null,
            'city' => $collapse($this->input('city')) ?: null,
            'source' => $origin === 'booking' ? null : $source,
            'sourceOther' => $origin === 'landing' && $source === 'lainnya' ? ($collapse($this->input('sourceOther')) ?: null) : null,
            'theme' => $origin === 'booking' ? ($collapse($this->input('theme')) ?: null) : null,
        ]);
    }

    public function rules(): array
    {
        $landing = $this->input('origin') === 'landing';
        $today = Carbon::now(config('diamengundang.timezone'))->toDateString();

        return [
            'name' => ['required', 'string', 'min:2', 'max:80'],
            'whatsapp' => ['required', 'string', 'regex:/^08\d{8,12}$/'],
            'eventDate' => [$landing ? 'required' : 'nullable', 'date_format:Y-m-d', "after_or_equal:{$today}"],
            'city' => [$landing ? 'required' : 'nullable', 'string', 'min:2', 'max:60'],
            'source' => [$landing ? 'required' : 'nullable', Rule::in(array_keys(Lead::SOURCES))],
            'sourceOther' => [Rule::requiredIf($landing && $this->input('source') === 'lainnya'), 'nullable', 'string', 'min:2', 'max:80'],
            'theme' => ['nullable', 'string', 'max:120'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi.',
            'name.min' => 'Nama minimal 2 karakter.',
            'name.max' => 'Nama maksimal 80 karakter.',
            'whatsapp.required' => 'Nomor WhatsApp wajib diisi.',
            'whatsapp.regex' => 'Nomor WhatsApp harus diawali 08, 10–14 digit.',
            'eventDate.required' => 'Tanggal acara wajib diisi.',
            'eventDate.date_format' => 'Format tanggal acara tidak dikenali.',
            'eventDate.after_or_equal' => 'Tanggal acara tidak boleh sebelum hari ini.',
            'city.required' => 'Kota asal wajib diisi.',
            'city.min' => 'Kota asal minimal 2 karakter.',
            'city.max' => 'Kota asal maksimal 60 karakter.',
            'source.required' => 'Pilih salah satu sumber terlebih dahulu.',
            'source.in' => 'Pilihan sumber tidak dikenali.',
            'sourceOther.required' => 'Sumber lainnya wajib diisi.',
            'sourceOther.min' => 'Sumber lainnya minimal 2 karakter.',
            'sourceOther.max' => 'Sumber lainnya maksimal 80 karakter.',
        ];
    }
}
