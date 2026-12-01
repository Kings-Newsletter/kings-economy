import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * O site é publicado em kingsnewsletter.com/economy: o projeto da King's Newsletter
 * repassa /economy/* para este projeto (rewrite no vercel.json de lá). Por isso todos os
 * arquivos ficam sob /economy/, inclusive no dev.
 */
export default defineConfig({
  base: '/economy/',
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
});
