import type { ButtonHTMLAttributes, ComponentProps } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost'

const base =
  'inline-flex h-10 items-center justify-center gap-2 rounded-sm px-4 font-sans text-[14px] font-medium transition-colors disabled:opacity-50'

const variants: Record<Variant, string> = {
  primary: 'bg-rubric text-rubric-ink hover:opacity-90',
  secondary: 'border border-rule text-ink hover:bg-paper-2',
  ghost: 'text-ink hover:bg-paper-2',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }

export function Button({ variant = 'secondary', className = '', type = 'button', ...rest }: Props) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...rest} />
}

/** Tombol ikon persegi 40px. Wajib diberi `aria-label`. */
export function IconButton({
  className = '',
  type = 'button',
  ...rest
}: ComponentProps<'button'> & { 'aria-label': string }) {
  return (
    <button
      type={type}
      className={`inline-flex size-10 items-center justify-center rounded-sm text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink ${className}`}
      {...rest}
    />
  )
}
