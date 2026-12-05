import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// default base './' -> relocatable build (works under /apps/aljazari/app/ and inside the APK)
// --mode apk -> no service worker (assets are local inside the APK)
export default defineConfig(({ mode }) => {
  const apk = mode === 'apk';
  return {
    base: process.env.BASE ?? './',
    define: { __NO_SW__: JSON.stringify(apk) },
    build: { target: 'es2022', sourcemap: false, assetsInlineLimit: 0 },
    plugins: apk
      ? []
      : [
          VitePWA({
            registerType: 'autoUpdate',
            injectRegister: false,
            includeAssets: ['icon.svg'],
            manifest: {
              name: 'الجزري: آلات الماء والوقت',
              short_name: 'الجزري',
              description: 'أعد بناء آلات الجزري بفيزياء حقيقية',
              lang: 'ar',
              dir: 'rtl',
              display: 'standalone',
              orientation: 'portrait',
              background_color: '#E3CFA8',
              theme_color: '#E3CFA8',
              start_url: '.',
              scope: '.',
              icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,woff2,png,webp,jpg,svg,json,webmanifest}'],
              navigateFallback: 'index.html',
              cleanupOutdatedCaches: true,
            },
          }),
        ],
  };
});
