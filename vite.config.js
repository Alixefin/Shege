import { defineConfig } from 'vite';
import { YEAR, NEXT_YEAR } from './src/config.js';

// Fills %YEAR% / %NEXT_YEAR% in index.html at build time,
// so the year is only ever set in src/config.js.
const yearPlugin = () => ({
    name: 'shege-year',
    transformIndexHtml: (html) =>
        html.replaceAll('%YEAR%', String(YEAR)).replaceAll('%NEXT_YEAR%', String(NEXT_YEAR))
});

export default defineConfig({
    base: './',
    plugins: [yearPlugin()]
});
