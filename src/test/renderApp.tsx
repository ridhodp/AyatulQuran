import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import { ChatPage } from '@/features/chat/ChatPage'
import { AppShell } from '@/routes/AppShell'
import { DoaListPage } from '@/features/doa/DoaListPage'
import { DoaPage } from '@/features/doa/DoaPage'
import { PrayerTimesPage } from '@/features/prayer/PrayerTimesPage'
import { TahlilPage } from '@/features/tahlil/TahlilPage'
import { HomePage } from '@/routes/HomePage'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { SurahListPage } from '@/routes/SurahListPage'
import { SurahPage } from '@/routes/SurahPage'
import surah1 from './fixtures/surah-1.json'
import surah112 from './fixtures/surah-112.json'
import surahList from './fixtures/surah-list.json'
import doaList from './fixtures/doa-list.json'
import shalatJadwal from './fixtures/shalat-jadwal.json'
import shalatKabkota from './fixtures/shalat-kabkota-dki.json'
import shalatProvinsi from './fixtures/shalat-provinsi.json'

const FIXTURES: Record<string, unknown> = {
  '/surat': surahList,
  '/surat/1': surah1,
  '/surat/112': surah112,
  // Subset asli respons /api/doa (beberapa item saja, `total` disesuaikan).
  '/api/doa': doaList,
  '/shalat/provinsi': shalatProvinsi,
  '/shalat/kabkota': shalatKabkota,
  '/shalat': shalatJadwal,
}

/**
 * Ganti fetch dengan respons API asli dari fixtures. Path tak dikenal → 404.
 * `chat` (opsional) menjawab POST /api/chat dengan body permintaan yang sudah di-parse.
 */
export function mockApi(chat?: (body: unknown) => Response | Promise<Response>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url === '/api/chat' && chat) return chat(JSON.parse(String(init?.body)))
    const path = new URL(url, 'http://localhost').pathname.replace('/api/v2', '')
    if (!url.startsWith('https://equran.id')) console.warn('[mockApi] fetch tak terduga:', url)
    const body = FIXTURES[path]
    return body ? Response.json(body) : new Response('not found', { status: 404 })
  })
}

/** Render aplikasi lengkap (shell + route) di URL tertentu. */
export function renderApp(url: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(
    [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'surah', element: <SurahListPage /> },
          { path: 'surah/:nomor', element: <SurahPage /> },
          { path: 'tahlil', element: <TahlilPage /> },
          { path: 'doa', element: <DoaListPage /> },
          { path: 'doa/:id', element: <DoaPage /> },
          { path: 'jadwal-sholat', element: <PrayerTimesPage /> },
          { path: 'tanya', element: <ChatPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
    { initialEntries: [url] },
  )
  return {
    router,
    ...render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    ),
  }
}
