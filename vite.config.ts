import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Automatically injects <link rel="preload"> for the hashed Hero LCP image
 * into the built index.html so it downloads in parallel with HTML/JS.
 */
function preloadHeroLcpPlugin(): Plugin {
  return {
    name: 'preload-hero-lcp',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;
      const heroAsset = Object.keys(ctx.bundle).find(
        (key) => key.includes('hero-lab-') && key.endsWith('.webp'),
      );
      if (!heroAsset) return html;
      const tag = `    <link rel="preload" as="image" type="image/webp" href="/${heroAsset}" fetchpriority="high" />\n`;
      return html.replace('</head>', `${tag}  </head>`);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), preloadHeroLcpPlugin(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,
    port: Number(process.env.VITE_PORT) || 5173,
  },
  build:
    mode === 'single'
      ? { outDir: 'dist-single', assetsInlineLimit: 100000000, cssCodeSplit: false }
      : {
          rollupOptions: {
            output: {
              manualChunks: {
                'react-vendor': ['react', 'react-dom'],
                'motion-vendor': ['framer-motion'],
              },
            },
          },
        },
}));
