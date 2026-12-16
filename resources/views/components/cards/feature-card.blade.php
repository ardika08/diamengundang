{{--
  Feature card: homepage features grid (PRD A.3).
  Accepts a simple icon name (line svg) + title + description.
--}}
@props([
    'icon' => 'check',   // 'check' | 'timer' | 'qr' | 'whatsapp' | 'message' | 'send'
    'title' => '',
    'description' => '',
])

@php
    $icons = [
        'check' => '<path d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>',
        'timer' => '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
        'qr' => '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v3M20 20h1"/>',
        'whatsapp' => '<path d="M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18Zm-3.5-6.5c1.5 3 4.5 3.5 6 2.5 1-.6 1-2 .1-2.6l-1.2-.8c-.6-.4-1.3-.2-1.6.4l-.3.5c-1-.5-1.8-1.3-2.3-2.3l.5-.3c.6-.3.8-1 .4-1.6l-.8-1.2c-.6-1-2-1-2.6-.1-1 1.5-.4 4.5 1.8 7.3Z"/>',
        'message' => '<path d="M7.5 8.25h9m-9 3H12m-9.75 3V5.625A2.625 2.625 0 0 1 4.875 3h14.25a2.625 2.625 0 0 1 2.625 2.625v9.75a2.625 2.625 0 0 1-2.625 2.625H9l-3.75 3.75V14.25Z"/>',
        'send' => '<path d="M6 12 3.269 3.126a1 1 0 0 1 1.375-1.187l18 8.25a1 1 0 0 1 0 1.822l-18 8.25a1 1 0 0 1-1.375-1.187L6 12Zm0 0h13.5"/>',
    ];
    $iconPath = $icons[$icon] ?? $icons['check'];
@endphp

<div class="flex flex-col gap-4 rounded-[16px] border border-border bg-white p-6 transition-colors duration-200 hover:border-border-strong" {{ $attributes->merge(['class' => 'h-full']) }}>
    <div class="flex h-12 w-12 items-center justify-center rounded-[12px] bg-primary-soft text-primary">
        <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">{!! $iconPath !!}</svg>
    </div>
    <h3 class="text-lg font-semibold text-text">{{ $title }}</h3>
    <p class="text-sm leading-relaxed text-text-secondary">{{ $description }}</p>
</div>
