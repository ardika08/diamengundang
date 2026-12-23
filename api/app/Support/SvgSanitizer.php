<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Allowlist SVG cleaner for the logo upload: keeps shapes, paths, text, gradients and safe presentation attributes;
 * drops scripts, event handlers, foreignObject, external references and anything not on the list.
 * Returns null when the file is not a parseable SVG.
 */
class SvgSanitizer
{
    private const ELEMENTS = [
        'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'defs',
        'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'title', 'desc', 'use', 'symbol',
    ];

    private const ATTRIBUTES = [
        'id', 'class', 'viewbox', 'width', 'height', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'd', 'points',
        'fill', 'fill-opacity', 'fill-rule', 'clip-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin',
        'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-opacity', 'opacity', 'transform', 'offset',
        'stop-color', 'stop-opacity', 'gradientunits', 'gradienttransform', 'fx', 'fy', 'clip-path', 'mask', 'font-family',
        'font-size', 'font-weight', 'letter-spacing', 'text-anchor', 'dominant-baseline', 'preserveaspectratio', 'xmlns',
        'version', 'href', 'xlink:href', 'clippathunits', 'maskunits', 'style',
    ];

    public static function clean(string $svg): ?string
    {
        if (preg_match('/<!DOCTYPE|<!ENTITY/i', $svg)) {
            return null;
        }
        $doc = new DOMDocument;
        $prev = libxml_use_internal_errors(true);
        $ok = $doc->loadXML($svg, LIBXML_NONET);
        libxml_clear_errors();
        libxml_use_internal_errors($prev);
        if (! $ok || ! $doc->documentElement || strtolower($doc->documentElement->localName) !== 'svg') {
            return null;
        }
        self::walk($doc->documentElement);

        return $doc->saveXML($doc->documentElement) ?: null;
    }

    private static function walk(DOMNode $node): void
    {
        foreach (iterator_to_array($node->childNodes) as $child) {
            if ($child instanceof DOMElement) {
                if (! in_array(strtolower($child->localName), self::ELEMENTS, true)) {
                    $node->removeChild($child);

                    continue;
                }
                self::attributes($child);
                self::walk($child);
            } elseif ($child->nodeType !== XML_TEXT_NODE) {
                $node->removeChild($child); // comments, processing instructions, CDATA
            }
        }
        if ($node instanceof DOMElement && $node === $node->ownerDocument?->documentElement) {
            self::attributes($node);
        }
    }

    private static function attributes(DOMElement $el): void
    {
        foreach (iterator_to_array($el->attributes) as $attr) {
            $name = strtolower($attr->nodeName);
            $value = trim($attr->nodeValue ?? '');
            $allowed = in_array($name, self::ATTRIBUTES, true);
            // Only same-document references (#id); no javascript:, data:, or remote URLs.
            if ($allowed && in_array($name, ['href', 'xlink:href'], true) && ! str_starts_with($value, '#')) {
                $allowed = false;
            }
            if ($allowed && preg_match('/javascript:|expression\s*\(|url\s*\(\s*[\'"]?\s*(?!#)/i', $value)) {
                $allowed = false;
            }
            if (! $allowed) {
                $el->removeAttributeNode($attr);
            }
        }
    }
}
