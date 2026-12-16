{{--
  Form field wrapper + input control (label above, error below).
  Accessible: label tied via for/id, errors via aria-describedby.

  Usage:
    <x-form-field name="nama" label="Nama" :error="$errors->first('nama')" hint="...">
        <x-slot:help>...</x-slot>
    </x-form-field>
--}}
@props([
    'name' => '',
    'label' => '',
    'type' => 'text',
    'value' => '',
    'placeholder' => '',
    'error' => null,
    'required' => false,
    'autocomplete' => null,
    'inputmode' => null,
    'min' => null,
    'hint' => null,
])

@php
    $id = $name;
    $errorId = $error ? $id . '-error' : null;
    $ariaDescribedBy = $errorId ?: (($hint || $slot->isNotEmpty()) ? $id . '-hint' : null);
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
        type="{{ $type }}"
        value="{{ old($name, $value) }}"
        placeholder="{{ $placeholder }}"
        @if($required) required @endif
        @if($autocomplete) autocomplete="{{ $autocomplete }}" @endif
        @if($inputmode) inputmode="{{ $inputmode }}" @endif
        @if($min) min="{{ $min }}" @endif
        @if($ariaDescribedBy) aria-describedby="{{ $ariaDescribedBy }}" @endif
        @if($error) aria-invalid="true" @endif
        {{ $attributes->merge(['class' => \Illuminate\Support\Arr::toCssClasses([
            'w-full px-4 py-3 text-base text-text bg-surface border rounded-[10px] transition-colors duration-150',
            'border-border-strong focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary',
            'placeholder:text-text-muted',
            $error ? 'border-danger focus:border-danger focus:ring-danger/20' : '',
            $attributes->get('class', ''),
        ])]) }}
    >

    @if($error)
        <p id="{{ $errorId }}" class="mt-1.5 text-sm text-danger" role="alert">{{ $error }}</p>
    @elseif($hint || $slot->isNotEmpty())
        <p id="{{ $id . '-hint' }}" class="mt-1.5 text-sm text-text-secondary">{{ $hint ?? $slot }}</p>
    @endif
</div>
