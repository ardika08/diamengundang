{{--
  Persistent single-flight form field wrapper (name + label + control + error).
  Used by the lead form. Usage:
    <x-form-field name="nama" label="Nama" :error="$form->errors['nama']">
        <x-slot:help>Contoh: Budi Santoso</x-slot>
        {{-- live control --}}
    </x-form-field>
--}}
@props([
    'name' => '',
    'label' => '',
    'error' => null,
    'required' => false,
    'hint' => null,
    'id' => null,
    'class' => '',
])

@php
    $id = $id ?? $name;
    $errorId = $error ? $id . '-error' : null;
@endphp

<div class="mb-4">
    @if($label)
        <label for="{{ $id }}" class="block mb-1.5 text-sm font-medium text-text">
            {{ $label }}
            @if($required) <span aria-hidden="true" class="text-danger">*</span> @endif
        </label>
    @endif

    {{ $slot }}

    @if($hint && !$error)
        <p id="{{ $id . '-hint' }}" class="mt-1.5 text-xs text-text-secondary">{{ $hint }}</p>
    @endif

    @if($error)
        <p id="{{ $errorId }}" class="mt-1.5 text-xs text-danger" role="alert">{{ $error }}</p>
    @endif
</div>
