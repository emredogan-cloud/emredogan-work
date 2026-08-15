import { Hero } from '@/components/sections/hero';
import { Showcase } from '@/components/sections/showcase';
import { Approach } from '@/components/sections/approach';
import { Trajectory } from '@/components/sections/trajectory';
import { Stack } from '@/components/sections/stack';
import { Credentials } from '@/components/sections/credentials';
import { Contact } from '@/components/sections/contact';
import { projectsJsonLd } from '@/lib/jsonld';

/**
 * The site is a single composed scroll (ROADMAP §P13) rather than a set of
 * routes. Section order follows the narrative arc: who → what was built →
 * how it is built → the path here → the tools → what is verifiable → contact.
 *
 * Every section below is a Server Component except where interaction forces
 * otherwise, so the HTML a crawler or a JS-disabled visitor receives already
 * contains the complete narrative.
 */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsJsonLd()) }}
      />
      <Hero />
      <Showcase />
      <Approach />
      <Trajectory />
      <Stack />
      <Credentials />
      <Contact />
    </>
  );
}
