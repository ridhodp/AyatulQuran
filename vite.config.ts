/// <reference types="vitest/config" />
import type { IncomingMessage, ServerResponse } from 'node:http'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Menjalankan /api/chat di dev server Vite dengan handler yang sama seperti di Vercel,
 * jadi `pnpm dev` cukup tanpa `vercel dev`. Kunci API dibaca dari .env.local.
 */
function devApi(): Plugin {
  return {
    name: 'ayatulquran-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          // Baca ulang .env.local tiap permintaan: kunci yang baru diisi langsung aktif tanpa restart.
          Object.assign(
            process.env,
            loadEnv(server.config.mode, server.config.envDir || process.cwd(), ''),
          )
          const mod = await server.ssrLoadModule('/server/chat/index.ts')
          const response: Response = await mod.handleChat(await toRequest(req))
          await sendResponse(res, response)
        } catch (err) {
          server.config.logger.error(`[dev-api] ${String(err)}`)
          res.statusCode = 500
          res.end('Internal error')
        }
      })
    },
  }
}

async function toRequest(req: IncomingMessage): Promise<Request> {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk as Buffer)
  const headers = new Headers()
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v)
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
  // Middleware hanya dipasang di /api/chat, jadi URL-nya tetap.
  return new Request('http://localhost/api/chat', {
    method: req.method,
    headers,
    body: hasBody ? Buffer.concat(chunks) : undefined,
  })
}

async function sendResponse(res: ServerResponse, response: Response) {
  res.statusCode = response.status
  response.headers.forEach((v, k) => res.setHeader(k, v))
  res.end(Buffer.from(await response.arrayBuffer()))
}

export default defineConfig(({ mode }) => {
  // Variabel tanpa prefiks VITE_ (mis. GEMINI_API_KEY) hanya untuk server, tidak masuk bundle.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [react(), tailwindcss(), devApi()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
