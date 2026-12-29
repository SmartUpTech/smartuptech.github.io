import { defineConfig } from 'astro/config';

// Served under https://smartuptech.in/anant-panchang-web/ for now; set `site`/`base` here when it moves to its own domain.
export default defineConfig({
  site: 'https://smartuptech.in',
  base: '/anant-panchang-web',
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: { build: { target: 'es2022' } },
});
