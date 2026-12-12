import type { ReactNode } from 'react'

type Props = {
  title?: string
  children: ReactNode
  action?: ReactNode
  role?: 'status' | 'alert'
}

/** Pesan kosong/error: satu kalimat + satu aksi. Tanpa ilustrasi. */
export function StatusMessage({ title, children, action, role = 'status' }: Props) {
  return (
    <div role={role} className="max-w-[52ch] py-12">
      {title && <h2 className="mb-2 font-serif text-[22px] font-medium text-ink">{title}</h2>}
      <p className="font-serif text-[17px] leading-relaxed text-ink-2">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
