import { useEffect } from 'react'
import { ARABIC_SIZES, useSettings } from '@/stores/settings'

/** Terapkan tema & ukuran teks Arab dari pengaturan ke elemen <html>. */
export function useApplySettings() {
  const theme = useSettings((s) => s.theme)
  const arabicSize = useSettings((s) => s.arabicSize)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    document.documentElement.style.setProperty('--arabic-size', `${ARABIC_SIZES[arabicSize]}px`)
  }, [arabicSize])
}
