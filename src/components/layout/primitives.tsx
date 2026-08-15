import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Layout primitives — ROADMAP §P5.4.
 *
 * These exist so that "deliberate grid violation" is a decision recorded in
 * markup rather than a one-off negative margin someone has to reverse-engineer
 * six months later. `Bleed` is the interesting one: brutalism breaks the grid
 * constantly, and doing that ad hoc is how a layout stops being reproducible.
 */

export function Container({
  children,
  className,
  wide = false,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly wide?: boolean;
}) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-[var(--spacing-gutter)]',
        wide ? 'max-w-[var(--container-site)]' : 'max-w-[1440px]',
        className,
      )}
    >
      {children}
    </div>
  );
}

/**
 * A labelled landmark. Every major surface on the site is one of these, so the
 * heading outline and the landmark list stay in agreement — which is what makes
 * the page navigable by screen reader alone.
 */
export function Section({
  id,
  labelledBy,
  children,
  className,
}: {
  readonly id: string;
  readonly labelledBy: string;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn('relative w-full', className)}
      style={{ scrollMarginTop: '6rem' }}
    >
      {children}
    </section>
  );
}

/** Escapes the container to full viewport width. The direction's off-canvas
 *  bleed, expressed once. `overflow-x: clip` on body absorbs the overhang. */
export function Bleed({
  children,
  className,
}: {
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return <div className={cn('bleed-full', className)}>{children}</div>;
}

/**
 * The exposed twelve-column grid. Brutalism shows its construction, so the
 * grid is a visible element at section boundaries rather than an invisible
 * scaffold.
 */
export function Grid({
  children,
  className,
  showRules = false,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly showRules?: boolean;
}) {
  return (
    <div
      className={cn(
        'grid grid-cols-4 gap-[var(--spacing-gutter)] md:grid-cols-8 lg:grid-cols-12',
        showRules && 'grid-exposed',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** The monospace instrumentation label used throughout the site — section
 *  indices, coordinates, metadata. Decorative by default; pass `id` when it
 *  labels something real. */
export function Label({
  children,
  className,
  id,
  style,
}: {
  readonly children: ReactNode;
  readonly className?: string;
  readonly id?: string;
  /** Chapters tint their own labels with the project accent, which is data
   *  rather than a design token, so it arrives as an inline style. */
  readonly style?: React.CSSProperties;
}) {
  return (
    <span id={id} className={cn('label-mono', className)} style={style}>
      {children}
    </span>
  );
}

/**
 * Section heading block: monospace index + display heading.
 *
 * The heading level is a prop rather than hardcoded, because exactly one <h1>
 * may exist per page and the section that owns it changes by route.
 */
export function SectionTitle({
  index,
  eyebrow,
  title,
  id,
  level = 2,
  className,
}: {
  readonly index: string;
  readonly eyebrow?: string;
  readonly title: ReactNode;
  readonly id: string;
  readonly level?: 1 | 2 | 3;
  readonly className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-center gap-4">
        <Label className="text-signal">{index}</Label>
        <span aria-hidden="true" className="bg-line h-px flex-1" />
        {eyebrow ? <Label>{eyebrow}</Label> : null}
      </div>
      <Headline level={level} id={id}>
        {title}
      </Headline>
    </div>
  );
}

/**
 * Renders the requested heading level explicitly.
 *
 * A computed `h${level}` tag needs a cast that defeats the very checking it
 * claims to satisfy, and there are only three cases — so they are written out.
 * Exactly one <h1> may exist per page, which is why the level is a prop at all.
 */
function Headline({
  level,
  id,
  children,
}: {
  readonly level: 1 | 2 | 3;
  readonly id: string;
  readonly children: ReactNode;
}) {
  const className = 'display-md text-fg';
  const style = { textWrap: 'balance' } as const;
  if (level === 1) {
    return (
      <h1 id={id} className={className} style={style}>
        {children}
      </h1>
    );
  }
  if (level === 3) {
    return (
      <h3 id={id} className={className} style={style}>
        {children}
      </h3>
    );
  }
  return (
    <h2 id={id} className={className} style={style}>
      {children}
    </h2>
  );
}
