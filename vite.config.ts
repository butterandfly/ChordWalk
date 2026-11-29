import { defineConfig } from 'vite';
import { alphaTab } from '@coderline/alphatab-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    alphaTab(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'ChordWalk — 练琴助手',
        short_name: 'ChordWalk',
        description: '交互式练琴 PWA 应用，基于 alphaTab 实时渲染乐谱与多轨伴奏播放。',
        theme_color: '#18181b',
        background_color: '#09090b',
        display: 'standalone',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 16 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,woff2,woff,otf,ttf,sf2}'],
        globIgnores: ['**/sonivox.*'],
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
