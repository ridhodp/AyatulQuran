import { Moon, Sun } from 'lucide-react'
import { copy } from '@/lib/copy'
import { useSettings } from '@/stores/settings'
import { IconButton } from './Button'

/** Hanya dua tema. Ikon menunjukkan tujuan: bulan untuk masuk gelap, matahari untuk kembali terang. */
export function ThemeToggle() {
  const theme = useSettings((s) => s.theme)
  const toggleTheme = useSettings((s) => s.toggleTheme)
  const dark = theme === 'dark'
  const label = dark ? copy.theme.toLight : copy.theme.toDark
  const Icon = dark ? Sun : Moon

  return (
    <IconButton aria-label={label} title={label} onClick={toggleTheme}>
      <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
    </IconButton>
  )
}
