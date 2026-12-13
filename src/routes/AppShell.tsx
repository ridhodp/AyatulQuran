import { lazy, Suspense, useEffect, useState } from 'react'
import { Settings } from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { IconButton } from '@/components/Button'
import { Ornament } from '@/components/Ornament'
import { useAudio } from '@/features/audio/audioStore'
import { useSettingsDialog } from '@/features/settings/settingsDialogStore'
import { useApplySettings } from '@/hooks/useApplySettings'
import { copy } from '@/lib/copy'
import { MobileNav } from './MobileNav'
import { NAV_ITEMS } from './navItems'

/** Header polos; garis bawah baru muncul setelah halaman discroll. */
function useScrolled(threshold = 4) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex h-10 items-center px-2 font-sans text-[14px] transition-colors ${
    isActive
      ? 'text-ink underline decoration-rubric decoration-1 underline-offset-[6px]'
      : 'text-ink-2 hover:text-ink'
  }`

// Pemutar dimuat hanya ketika ada yang diputar, agar tidak menambah JS awal.
// Pop-up Pengaturan memuat mesin audio (ganti qari), jadi ikut dimuat saat dibuka saja.
const SettingsDialog = lazy(() =>
  import('@/features/settings/SettingsDialog').then((m) => ({ default: m.SettingsDialog })),
)

const AudioBar = lazy(() =>
  import('@/features/audio/AudioBar').then((m) => ({ default: m.AudioBar })),
)

export function AppShell() {
  useApplySettings()
  const scrolled = useScrolled()
  const audioActive = useAudio((s) => s.status !== 'idle')
  const settingsOpen = useSettingsDialog((d) => d.isOpen)
  const openSettings = useSettingsDialog((d) => d.open)

  // Ruang untuk pemutar melayang, dipakai elemen yang menempel di bawah (mis. kolom chat).
  useEffect(() => {
    document.documentElement.style.setProperty('--audio-bar-space', audioActive ? '76px' : '0px')
  }, [audioActive])

  return (
    <>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-paper focus:px-3 focus:py-2"
      >
        {copy.skipToContent}
      </a>

      <header
        className={`sticky top-0 z-20 border-b bg-paper transition-colors ${
          scrolled ? 'border-rule' : 'border-transparent'
        }`}
      >
        <div className="relative mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-1">
            {/* Layar < 1024px: tautan pindah ke menu di kiri. -ml-2 menyejajarkan ikon dengan tepi konten. */}
            <div className="-ml-2 lg:hidden">
              <MobileNav />
            </div>
            <Link
              to="/"
              className="flex items-center gap-2 font-serif text-[20px] font-medium tracking-[-0.01em] text-ink"
            >
              <Ornament size={18} className="text-rubric" />
              <span>{copy.appName}</span>
            </Link>
          </div>

          {/* Tautan diposisikan absolut agar tepat di tengah header, tidak bergeser oleh lebar logo. */}
          <nav
            aria-label={copy.nav.main}
            className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1 max-lg:hidden"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <IconButton
            aria-label={copy.settings.open}
            aria-haspopup="dialog"
            title={copy.settings.nav}
            onClick={openSettings}
            className="-mr-2"
          >
            <Settings size={18} strokeWidth={1.5} aria-hidden="true" />
          </IconButton>
        </div>
      </header>

      <main id="konten" tabIndex={-1} className="mx-auto max-w-[1120px] px-5 pb-28 outline-none">
        <Outlet />
      </main>

      {audioActive && (
        <Suspense fallback={null}>
          <AudioBar />
        </Suspense>
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsDialog />
        </Suspense>
      )}

      <ScrollRestoration />
    </>
  )
}
