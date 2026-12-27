import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'
import { sentryTanstackStart } from '@sentry/tanstackstart-react/vite'

const config = defineConfig({
  // enables the `~/` path alias
  resolve: { tsconfigPaths: true },
  // Sentry's Vercel integration sets NEXT_PUBLIC_SENTRY_DSN and the SENTRY_* build
  // variables. The DSN is public: every visitor's browser gets it.
  define: {
    'import.meta.env.VITE_SENTRY_DSN': JSON.stringify(process.env.NEXT_PUBLIC_SENTRY_DSN ?? ''),
    'import.meta.env.VITE_SENTRY_ENVIRONMENT': JSON.stringify(process.env.VERCEL_ENV ?? 'development'),
  },
  plugins: [
    tailwindcss(),
    // No prerendering: the index loader returns live DB data, and a build-time
    // snapshot flashes stale values until the client refetches it.
    tanstackStart(),
    nitro({
      preset: 'vercel',
    }),
    viteReact(),
    // Uploads source maps so errors show real file names and lines
    sentryTanstackStart({
      telemetry: false,
      // A Sentry outage must not stop a deploy
      errorHandler: (error) => console.warn('[Sentry]', error.message),
    }),
  ],
})

export default config
