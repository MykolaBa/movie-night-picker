import type { ButtonHTMLAttributes } from 'react'
import { buttonStyles } from './buttonStyles'
import type { ButtonSize, ButtonVariant } from './buttonStyles'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant, size, className, ...props }: Props) {
  return (
    <button
      type="button"
      className={buttonStyles(variant, size, className)}
      {...props}
    />
  )
}
