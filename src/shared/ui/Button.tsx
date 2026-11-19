import type { ComponentProps } from 'react'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import type { ButtonSize, ButtonVariant } from '@/shared/ui/buttonStyles'

interface Props extends ComponentProps<'button'> {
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
