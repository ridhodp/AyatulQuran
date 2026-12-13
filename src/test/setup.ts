import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'

// Test server berjalan di lingkungan Node (tanpa DOM); bagian di bawah khusus jsdom.
if (typeof window !== 'undefined') {
  const { cleanup } = await import('@testing-library/react')

  // jsdom tidak menyediakan API ini.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  })
  Element.prototype.scrollIntoView = vi.fn()

  // jsdom tidak memutar media: tiru event yang dikirim browser saat play/pause.
  HTMLMediaElement.prototype.play = vi.fn(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('playing'))
    return Promise.resolve()
  })
  HTMLMediaElement.prototype.pause = vi.fn(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('pause'))
  })
  HTMLMediaElement.prototype.load = vi.fn()
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo

  // jsdom belum mendukung <dialog> modal: cukup tandai terbuka/tertutup.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }

  afterEach(() => {
    cleanup()
    localStorage.clear()
  })
}
