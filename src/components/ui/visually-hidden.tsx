import type { ReactNode } from 'react';

/**
 * Content available to assistive technology but not painted.
 *
 * Uses the clip-rect technique rather than `display: none` or
 * `visibility: hidden`, both of which remove the node from the accessibility
 * tree — which would defeat the entire purpose.
 */
export function VisuallyHidden({
  children,
  as: Component = 'span',
}: {
  readonly children: ReactNode;
  readonly as?: 'span' | 'div' | 'p';
}) {
  return <Component className="sr-only">{children}</Component>;
}
