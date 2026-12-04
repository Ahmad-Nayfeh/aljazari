import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// BASE=/aljazari/ npm run build  -> absolute sub-path build
// default './' -> relocatable build (works under any sub-path and inside Capacitor)
// --mode apk -> no service worker / manifest (assets are local inside the APK)
export default defineConfig(({ mode }) => {
  const base = process.env.BASE ?? './';
  const apk = mode === 'apk';
  return {
    base,
    define: { __NO_SW__: JSON.stringify(apk) },
    build: { target: 'es2022', sourcemap: false, assetsInlineLimit: 0 },
    plugins: apk
      ? []
      : [
          VitePWA({
            registerType: 'prompt',
            injectRegister: false,
            includeAssets: ['icon.svg'],
            manifest: {
              name: 'الجزري — نموذج أولي',
              short_name: 'الجزري',
              lang: 'ar',
              dir: 'rtl',
              display: 'fullscreen',
              orientation: 'portrait',
              background_color: '#E3CFA8',
              theme_color: '#E3CFA8',
              start_url: '.',
              scope: '.',
              icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,woff2,png,webp,svg,json,webmanifest}'],
              navigateFallback: 'index.html',
              cleanupOutdatedCaches: true,
            },
          }),
        ],
  };
});
