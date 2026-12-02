export type StudioSectionId =
  | 'templates'
  | 'couple-family'
  | 'events-venues'
  | 'design-layout'
  | 'gallery-music'
  | 'gifts-partners'
  | 'guests'
  | 'live-preview';

export type SaveStatus = 'saved' | 'saving' | 'unsaved';

export interface StudioChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  targetSection: StudioSectionId;
}

export const STUDIO_SECTIONS: {
  id: StudioSectionId;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'templates',
    label: 'Templates',
    shortLabel: 'Templates',
    description: 'Browse, preview & switch templates without losing data',
  },
  {
    id: 'couple-family',
    label: 'Couple & Family',
    shortLabel: 'Couple',
    description: 'Bride, groom, photos, story & family lineage',
  },
  {
    id: 'events-venues',
    label: 'Events & Venues',
    shortLabel: 'Events',
    description: 'Wedding dates, ceremony schedule & Google Maps venues',
  },
  {
    id: 'design-layout',
    label: 'Design & Layout',
    shortLabel: 'Design',
    description: 'Fonts, accent colours, cover framing & section order',
  },
  {
    id: 'gallery-music',
    label: 'Gallery & Music',
    shortLabel: 'Gallery',
    description: 'Photographs, captions & background music',
  },
  {
    id: 'gifts-partners',
    label: 'Gifts & Partners',
    shortLabel: 'Gifts',
    description: 'Gift contributions, UPI settings & wedding sponsors',
  },
  {
    id: 'guests',
    label: 'Guest Management',
    shortLabel: 'Guests',
    description: 'Registrations, side filters, notes & CSV export',
  },
  {
    id: 'live-preview',
    label: 'Live Preview',
    shortLabel: 'Preview',
    description: 'Desktop, mobile, English & Malayalam preview',
  },
];
