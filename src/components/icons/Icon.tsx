import type { ReactNode, SVGProps } from 'react';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Rendered size in px (square). Defaults to 1em so icons scale with text. */
  size?: number | string;
  /** Accessible name. Omit for decorative icons (the default), which are hidden from assistive tech. */
  title?: string;
}

/** Shared 24×24 stroke-icon frame: every icon uses currentColor and a 2px stroke. */
export function createIcon(name: string, paths: ReactNode, { filled = false } = {}) {
  function IconComponent({ size = '1em', title, ...rest }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke={filled ? 'none' : 'currentColor'}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        role={title ? 'img' : undefined}
        aria-hidden={title ? undefined : true}
        focusable="false"
        {...rest}
      >
        {title && <title>{title}</title>}
        {paths}
      </svg>
    );
  }
  IconComponent.displayName = `${name}Icon`;
  return IconComponent;
}
