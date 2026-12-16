{{--
  Date input with label above, error below.
  Usage:
    <x-form-date name="tanggal_acara" label="Tanggal acara" :error="$errors->first('tanggal_acara')" required :min="date('Y-m-d')" />
--}}
@props([
    'name' => '',
    'label' => '',
    'value' => '',
    'error' => null,
    'required' => false,
    'min' => null,
])

@php
    $id = $name;
    $errorId = $error ? $id . '-error' : null;
@endphp

<div class="mb-5">
    @if($label)
        <label for="{{ $id }}" class="block mb-2 text-sm font-medium text-text">
            {{ $label }}
            @if($required) <span aria-hidden="true" class="text-danger">*</span> @endif
        </label>
    @endif

    <input
        id="{{ $id }}"
        name="{{ $name }}"
        type="date"
        value="{{ old($name, $value) }}"
        @if($required) required @endif
        @if($min) min="{{ $min }}" @endif
        @if($errorId) aria-describedby="{{ $errorId }}" @endif
        @if($error) aria-invalid="true" @endif
        {{ $attributes->merge(['class' => \Illuminate\Support\Arr::toCssClasses([
            'w-full px-4 py-3 text-base text-text bg-surface border rounded-[10px] transition-colors duration-150',
            'border-border-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary',
            $error ? 'border-danger focus:border-danger focus:ring-danger/20' : '',
            $attributes->get('class', ''),
        ])]) }}
    >

    @if($error)
        <p id="{{ $errorId }}" class="mt-1.5 text-sm text-danger" role="alert">{{ $error }}</p>
    @endif
</div>
