export default function manifest() {
  return {
    name: 'TogoBoutik',
    short_name: 'TogoBoutik',
    description: 'Crée ta boutique en ligne au Togo en 2 minutes.',
    start_url: '/espace',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#25D366',
    lang: 'fr',
    icons: [
      { src: '/pwa-icon?s=192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon?s=512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon?s=512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
