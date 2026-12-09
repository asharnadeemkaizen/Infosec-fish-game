import type { ComponentProps, ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'chip';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps extends ComponentProps<'button'> {
  /** `primary` is the one main action on a screen; `secondary` is an outlined alternative. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to fill the row (used in button groups). */
  grow?: boolean;
  /** Decorative icon shown before the label. */
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  grow = false,
  icon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classNames(
        styles.button,
        styles[variant],
        styles[size],
        grow && styles.grow,
        className,
      )}
      {...rest}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
    </button>
  );
}
