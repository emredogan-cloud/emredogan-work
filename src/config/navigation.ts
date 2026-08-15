import type { NavItem } from '@/types/content';

/**
 * The section registry. Navigation, scroll-spy and the skip targets all read
 * from this one array, so a section cannot exist in the nav but not the page
 * (or the reverse, which is worse).
 */
export const navigation = [
  { id: 'index', label: 'Index', href: '#index', index: '00' },
  { id: 'work', label: 'Work', href: '#work', index: '01' },
  { id: 'approach', label: 'Approach', href: '#approach', index: '02' },
  { id: 'trajectory', label: 'Trajectory', href: '#trajectory', index: '03' },
  { id: 'stack', label: 'Stack', href: '#stack', index: '04' },
  { id: 'credentials', label: 'Credentials', href: '#credentials', index: '05' },
  { id: 'contact', label: 'Contact', href: '#contact', index: '06' },
] as const satisfies readonly NavItem[];

export type NavId = (typeof navigation)[number]['id'];
