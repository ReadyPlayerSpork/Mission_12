import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // For deployment to a subpath (e.g. https://example.com/bowling/), set base: '/bowling/'
  base: '/',
});
