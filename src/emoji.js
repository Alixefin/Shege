// Fluent 3D emoji, self-hosted in public/emoji (MIT, Microsoft).
// Same look on every phone, and they render inside shared images.
const base = import.meta.env.BASE_URL || './';

export const emojiSrc = (slug) => `${base}emoji/${slug}.png`;

export function emoji(slug, { size = 28, cls = '', alt = '' } = {}) {
    if (!slug) return '';
    return `<img class="emo ${cls}" src="${emojiSrc(slug)}" width="${size}" height="${size}" alt="${alt}" loading="lazy" decoding="async" draggable="false">`;
}
