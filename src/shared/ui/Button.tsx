import type { ComponentProps } from 'react'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import type { ButtonStyleOptions } from '@/shared/ui/buttonStyles'

type Props = ComponentProps<'button'> & Omit<ButtonStyleOptions, 'className'>

export function Button({ variant, size, shape, icon, className, ...props }: Props) {
  return (
    <button
      type="button"
      className={buttonStyles({ variant, size, shape, icon, className })}
      {...props}
    />
  )
}
