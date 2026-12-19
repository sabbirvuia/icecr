import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const root = path.dirname(fileURLToPath(import.meta.url))

/**
 * Runs every file in /api (api/members.js, api/push.js, ...) inside `npm run dev`, so
 * `vercel dev` is never needed. On Vercel itself the real serverless functions are used.
 * Add a new file api/<name>.js and /api/<name> works locally with no config change.
 * (Files in api/_lib are helpers, not routes.)
 */
function localApi(env) {
  return {
    name: 'local-api',

    configureServer(server) {
      // Make .env.local values (including secret server-only ones) visible to the API code.
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) process.env[key] = value
      }

      server.middlewares.use(async (req, res, next) => {
        const match = /^\/api\/([\w-]+)\/?(?:\?.*)?$/.exec(req.url || '')
        if (!match) return next()

        // Same tiny response helpers Vercel gives a serverless function.
        const out = {
          status(code) { res.statusCode = code; return out },
          json(body) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(body))
            return out
          },
        }

        const file = `/api/${match[1]}.js`
        if (!fs.existsSync(path.join(root, file))) return out.status(404).json({ error: `No API route ${file}` })

        let raw = ''
        for await (const chunk of req) raw += chunk
        try { req.body = raw ? JSON.parse(raw) : {} } catch { req.body = {} }

        try {
          const mod = await server.ssrLoadModule(file)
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
    // "@/lib/x" means "src/lib/x" everywhere, so moving a file never breaks a long ../../ path.
    resolve: { alias: { '@': path.join(root, 'src') } },

    plugins: [
      react(),
      tailwindcss(),

      // ICECR Progressive Web App (installable app + push alerts)
      VitePWA({
        // A new version takes over right away. Needed so push-alert code reaches installed apps.
        registerType: 'autoUpdate',
        workbox: {
          // public/push-sw.js holds the push + notification-click handlers.
          importScripts: ['push-sw.js'],
          // API calls must never be answered with the cached app shell.
          navigateFallbackDenylist: [/^\/api\//],
          cleanupOutdatedCaches: true,
        },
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

      // Serves /api/* locally (see above)
      localApi(env),
    ],
  }
})
