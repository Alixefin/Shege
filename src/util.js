// Escape user-typed text before it goes into innerHTML.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// Wrap each word in a span so it can animate in (kinetic type).
// --i drives the stagger delay in CSS.
export function kinetic(text, start = 0) {
    return esc(text).split(/\s+/).filter(Boolean).map((w, i) =>
        `<span class="kw" style="--i:${start + i}"><span>${w}</span></span>`).join(' ');
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Animate a number from 0 to its data-count value.
export function countUp(el, duration = 1200) {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || '';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el.textContent = target + suffix;
        return;
    }
    const start = performance.now();
    // If the page is hidden rAF won't run; leave the final number in place.
    if (document.hidden) { el.textContent = target + suffix; return; }
    const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
}
