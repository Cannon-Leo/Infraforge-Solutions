import { defineConfig, fontProviders } from 'astro/config';

// Set `site` to the live domain before launch: it turns on canonical and absolute share-image URLs.
export default defineConfig({
  // site: 'https://…',
  trailingSlash: 'always',
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Poppins',
      cssVariable: '--font-poppins',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: ['@fontsource/poppins/files/poppins-latin-400-normal.woff2'] },
          { weight: 500, style: 'normal', src: ['@fontsource/poppins/files/poppins-latin-500-normal.woff2'] },
          { weight: 600, style: 'normal', src: ['@fontsource/poppins/files/poppins-latin-600-normal.woff2'] },
        ],
      },
    },
  ],
});
