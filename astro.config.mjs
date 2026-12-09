// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // The live address the site is deployed to. It is served from the root of this domain,
  // so no `base` is needed (no /<repo>/ sub-path).
  site: 'https://infosec.kaizenpaint.pk',
  integrations: [react()],
  // Hide Astro's floating dev toolbar during `pnpm dev`.
  devToolbar: { enabled: false },
  // Self-hosted at build time (no runtime requests to a font CDN).
  fonts: [
    {
      name: 'Bungee',
      cssVariable: '--font-bungee',
      provider: fontProviders.fontsource(),
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Impact', 'sans-serif'],
    },
    {
      name: 'Lexend',
      cssVariable: '--font-lexend',
      provider: fontProviders.fontsource(),
      weights: [400, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
