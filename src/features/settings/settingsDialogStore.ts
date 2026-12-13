import { create } from 'zustand'

type DialogState = { isOpen: boolean; open: () => void; close: () => void }

/** Elemen yang membuka pop-up; fokus dikembalikan ke sini setelah ditutup. */
let opener: HTMLElement | null = null

/** Status buka/tutup pop-up Pengaturan. Kecil dan tanpa dependensi agar aman di bundle awal. */
export const useSettingsDialog = create<DialogState>()((set) => ({
  isOpen: false,
  open: () => {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    set({ isOpen: true })
  },
  close: () => {
    set({ isOpen: false })
    // <dialog> dilepas dari DOM saat ditutup, jadi browser tidak memulihkan fokus sendiri.
    queueMicrotask(() => opener?.focus())
  },
}))
