{{--
  Form select control with label above, error below.
  Usage:
    <x-form-select name="sumber" label="Tahu info Diamengundang dari mana" :options="config('site.lead_sources')" :error="$errors->first('sumber')" required />
--}}
@props([
    'name' => '',
    'label' => '',
    'options' => [],
    'value' => '',
    'placeholder' => '— Pilih —',
    'error' => null,
    'required' => false,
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

    <select
        id="{{ $id }}"
        name="{{ $name }}"
        @if($required) required @endif
        @if($errorId) aria-describedby="{{ $errorId }}" @endif
        @if($error) aria-invalid="true" @endif
        {{ $attributes->merge(['class' => \Illuminate\Support\Arr::toCssClasses([
            'w-full px-4 py-3 text-base text-text bg-surface border rounded-[10px] transition-colors duration-150 appearance-none',
            'border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-light',
            $error ? 'border-danger focus:border-danger focus:ring-danger/20' : '',
            $attributes->get('class', ''),
        ])]) }}
    >
        <option value="" disabled selected>{{ $placeholder }}</option>
        @foreach($options as $option)
            <option value="{{ $option }}" @selected(old($name, $value) === $option)>{{ $option }}</option>
        @endforeach
    </select>

    @if($error)
        <p id="{{ $errorId }}" class="mt-1.5 text-sm text-danger" role="alert">{{ $error }}</p>
    @endif
</div>
