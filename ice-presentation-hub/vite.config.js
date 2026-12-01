import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Runs /api/members inside `npm run dev`, so `vercel dev` is not needed locally.
// On Vercel itself the real serverless function in /api is used instead.
function localApi(env) {
  return {
    name: 'local-api',
    configureServer(server) {
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v

      server.middlewares.use('/api/members', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        try { req.body = raw ? JSON.parse(raw) : {} } catch { req.body = {} }

        const out = {
          status(code) { res.statusCode = code; return out },
          json(body) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); return out },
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

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), localApi(loadEnv(mode, process.cwd(), ''))],
}))
