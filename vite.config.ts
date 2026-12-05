import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages sert le site sous /Prob_Solutions/ (changer si le dépôt est renommé).
export default defineConfig({
	base: process.env.SITE_BASE ?? '/Prob_Solutions/',
	plugins: [react(), tailwindcss()],
});
