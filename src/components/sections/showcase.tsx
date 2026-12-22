import { getShowcaseChapters } from '@/data';
import { Container, Label, SectionTitle } from '@/components/layout/primitives';
import { Chapter } from '@/components/showcase/chapter';

/**
 * The showcase — ROADMAP §P12, the flagship phase.
 *
 * Eight interactive case studies rather than a card grid. The section itself is
 * a Server Component: the chapters' narrative content is in the initial HTML,
 * and only the scene registration inside each chapter is client-side. That is
 * what lets the whole showcase satisfy the STATIC-mode criterion — complete
 * narrative, zero Three.js bytes — without maintaining a second copy of it.
 */
export function Showcase() {
  const chapters = getShowcaseChapters();

  return (
    <section id="work" aria-labelledby="work-heading" className="relative z-[var(--z-content)]">
      <Container wide className="pt-[var(--spacing-section)]">
        <SectionTitle
          index="01"
          eyebrow={`${chapters.length} projects`}
          id="work-heading"
          title={
            <>
              Selected
              <br />
              <span className="text-signal">work.</span>
            </>
          }
        />
        <p className="text-subtitle text-fg-muted mt-8 max-w-2xl">
          Every project below was read back out of its own repository — manifests, module graphs,
          commit history and infrastructure code — before a word was written about it. Where
          something is not publicly reachable, it says so.
        </p>
        <Label className="mt-6 block">
          Scroll to move through the chapters · each drives its own 3D scene
        </Label>
      </Container>

      <div className="mt-[var(--spacing-chapter)]">
        {chapters.map((project, index) => (
          <Chapter key={project.slug} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}
