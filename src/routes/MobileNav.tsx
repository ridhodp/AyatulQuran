import { Menu, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { IconButton } from '@/components/Button'
import { copy } from '@/lib/copy'

const ITEMS = [
  { to: '/', label: copy.nav.surah, end: true },
  { to: '/tanya', label: copy.chat.nav, end: false },
]

/**
 * Navigasi layar sempit (< 640px): satu tombol menu yang membuka daftar tautan
 * di bawah header, bergaya daftar isi seperti beranda.
 */
export function MobileNav() {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()

  // Tutup setiap kali halaman berganti.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>('a')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="sm:hidden">
      <IconButton
        ref={buttonRef}
        aria-label={open ? copy.nav.closeMenu : copy.nav.openMenu}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? (
          <X size={20} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
        )}
      </IconButton>

      {open && (
        <>
          {/* Ketuk di luar menu untuk menutup. Disembunyikan dari pembaca layar; Esc dan tombol menu sudah cukup. */}
          <div
            aria-hidden="true"
            className="fixed inset-x-0 top-14 bottom-0 z-10 bg-ink/20"
            onClick={() => setOpen(false)}
          />
          <nav
            id={panelId}
            ref={panelRef}
            aria-label={copy.nav.main}
            className="absolute inset-x-0 top-full z-20 border-y border-rule bg-paper shadow-float"
          >
            <ul className="px-5 py-2">
              {ITEMS.map((item) => (
                <li key={item.to} className="border-b border-rule last:border-b-0">
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex h-14 items-center font-serif text-[20px] transition-colors ${
                        isActive ? 'text-rubric' : 'text-ink hover:text-rubric'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </div>
  )
}
