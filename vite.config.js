
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Runs /api/members inside `npm run dev`.
// On Vercel, the real serverless function in /api is used.
function localApi(env) {
  return {
    name: 'local-api',

    configureServer(server) {
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) {
          process.env[key] = value
        }
      }

      server.middlewares.use('/api/members', async (req, res) => {
        let raw = ''

        for await (const chunk of req) {
          raw += chunk
        }

        try {
          req.body = raw ? JSON.parse(raw) : {}
        } catch {
          req.body = {}
        }

        const out = {
          status(code) {
            res.statusCode = code
            return out
          },

          json(body) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(body))
            return out
          },
        }

        try {
          const mod = await server.ssrLoadModule('/api/members.js')
          await mod.default(req, out)
        } catch (err) {
          out.status(500).json({ error: err.message })
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      tailwindcss(),

      // ICECR Progressive Web App
      VitePWA({
        devOptions: {
          enabled: true,
        },
        manifest: {
          id: '/',
          name: 'ICECR - Academic Portal',
          short_name: 'ICECR',
          description:
            'Academic coordination portal for ICE Batch 262.',

          theme_color: '#111827',
          background_color: '#ffffff',

          display: 'standalone',
          scope: '/',
          start_url: '/',

          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable',
            },
          ],
        },
      }),

      // Keep existing local API functionality
      localApi(env),
    ],
  }
})
