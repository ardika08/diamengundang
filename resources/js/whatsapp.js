/**
 * Normalize WhatsApp number input to ^628[0-9]{7,10}$ exactly per PRD 4.6.
 *
 * Rules (PRD 4.6):
 *   1. Strip everything except digits.
 *   2. If the digits start with "0" → replace the leading "0" with "62".
 *   3. If the digits already start with "62" → keep as-is.
 *   4. Anything else → invalid (return null).
 *   5. Then must match ^628[0-9]{7,10}$ (i.e. 6 28 + 7..10 digits).
 *
 * Examples: "+62 812..." → digits "62812..." valid;
 *           "0812..." → "62812..." valid; "812..." invalid; "00812..." invalid.
 */
export function normalizeWhatsApp(raw) {
    if (!raw) return null;

    // 1. Keep only digits
    const digits = String(raw).replace(/\D/g, '');

    if (!digits) return null;

    let normalized;

    // 2. Starts with "0" → swap leading zero for "62"
    if (digits.startsWith('0')) {
        normalized = '62' + digits.slice(1);
    }
    // 3. Starts with "62" → keep
    else if (digits.startsWith('62')) {
        normalized = digits;
    }
    // 4. Anything else → invalid
    else {
        return null;
    }

    // 5. Pattern check: 628 + 7 to 10 digits (9 to 12 digits total)
    if (/^628[0-9]{7,10}$/.test(normalized)) {
        return normalized;
    }

    return null;
}
