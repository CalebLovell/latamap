import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig({
  // enables the `~/` path alias
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    // No prerendering: the index loader returns live DB data, and a build-time
    // snapshot flashes stale values until the client refetches it.
    tanstackStart(),
    nitro({
      preset: 'vercel',
    }),
    viteReact(),
  ],
})

export default config
