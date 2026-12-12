import { createBrowserRouter } from 'react-router'
import { AppShell } from './AppShell'
import { HomePage } from './HomePage'
import { NotFoundPage } from './NotFoundPage'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <HomePage /> },
          {
            path: 'surah/:nomor',
            // Halaman baca + mesin murottal dimuat terpisah; beranda tetap ringan.
            lazy: async () => ({ Component: (await import('./SurahPage')).SurahPage }),
          },
          {
            path: 'tanya',
            // Dimuat terpisah agar chatbot tidak menambah ukuran JS awal.
            lazy: async () => ({ Component: (await import('@/features/chat/ChatPage')).ChatPage }),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
