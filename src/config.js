// Single source of truth for the year. Change YEAR once and rebuild.
export const YEAR = 2026;           // the year being wrapped
export const NEXT_YEAR = YEAR + 1;  // the letter goes here

// Replaces {{YEAR}} and {{NEXT_YEAR}} placeholders in any copy.
export function t(text) {
    return String(text)
        .replaceAll('{{YEAR}}', YEAR)
        .replaceAll('{{NEXT_YEAR}}', NEXT_YEAR);
}
