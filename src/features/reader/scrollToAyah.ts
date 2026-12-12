const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Gulir ke ayat. Secara default fokus juga dipindah ke sana (untuk pembaca layar);
 * auto-scroll murottal memakai `focus: false` agar fokus keyboard pengguna tidak direbut.
 * Jarak dari header lengket diatur lewat `scroll-margin-top` pada AyahItem.
 */
export function scrollToAyah(ayah: number, { smooth = true, focus = true } = {}): boolean {
  const el = document.getElementById(String(ayah))
  if (!el) return false
  el.scrollIntoView({
    behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
    block: 'start',
  })
  if (focus) el.focus({ preventScroll: true })
  return true
}

/** "#255" → 255, selain itu null. */
export const parseAyahHash = (hash: string): number | null => {
  const m = /^#(\d{1,3})$/.exec(hash)
  return m ? Number(m[1]) : null
}
