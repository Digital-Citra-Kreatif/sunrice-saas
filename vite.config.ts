import { sunrice } from '@imajiner/admin-sdk/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// dist/admin.js, a file for each page and dist/admin.css, published to public/vendor/sunrice-saas.
export default defineConfig({
    plugins: [react(), tailwindcss(), sunrice({ entry: 'resources/js/admin.tsx' })],
    // A library isn't minified by default.
    build: { minify: 'terser' },
});
