import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import lessons from 'lessons-theme';

// The only lines to change for a new topic.
const USER = 'maku85';
const REPO = 'design-patterns';
const TITLE = 'Design Patterns';

export default defineConfig({
  site: `https://${USER}.github.io`,
  base: `/${REPO}`,
  integrations: [
    starlight({
      title: TITLE,
      // it: true enables the Italian version under /it/ (see README).
      plugins: [lessons({ repo: `https://github.com/${USER}/${REPO}`, it: true })],
      sidebar: [
        'lessons/introduction',
        { label: 'Creational', translations: { it: 'Creazionali' }, items: [{ autogenerate: { directory: 'lessons/creational' } }] },
        { label: 'Structural', translations: { it: 'Strutturali' }, items: [{ autogenerate: { directory: 'lessons/structural' } }] },
        { label: 'Behavioral', translations: { it: 'Comportamentali' }, items: [{ autogenerate: { directory: 'lessons/behavioral' } }] },
        { label: 'Beyond GoF', translations: { it: 'Oltre la GoF' }, items: [{ autogenerate: { directory: 'lessons/beyond-gof' } }] },
      ],
    }),
  ],
});
