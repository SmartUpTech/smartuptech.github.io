import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.smartuptech.in',
  redirects: {
    // Removed article that search engines may still link to.
    '/articles/sindhi-tipno/what-is-sindhi-tipno': '/articles/sindhi-tipno/sindhi-tipno-app-guide',
  },
  build: {
    format: 'file'
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
