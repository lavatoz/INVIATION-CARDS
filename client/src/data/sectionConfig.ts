import { InvitationSectionKey, SectionVisibilityMap } from '../types';

export const DEFAULT_SECTION_ORDER: InvitationSectionKey[] = [
  'groom',
  'bride',
  'story',
  'family',
  'events',
  'venues',
  'gallery',
  'rsvp',
  'gifts',
  'sponsors',
];

export const DEFAULT_SECTION_VISIBILITY: Record<InvitationSectionKey, boolean> = {
  groom: true,
  bride: true,
  story: true,
  family: true,
  events: true,
  venues: true,
  gallery: true,
  rsvp: true,
  gifts: true,
  sponsors: true,
};

export const INVITATION_SECTION_LABELS: Record<
  InvitationSectionKey,
  { label: string; description: string }
> = {
  groom: { label: 'Groom', description: "Groom's profile, title, and bio" },
  bride: { label: 'Bride', description: "Bride's profile, title, and bio" },
  story: { label: 'Our Story', description: 'Couple story and invitation message' },
  family: { label: 'Family', description: 'Groom & Bride family lineage and elders' },
  events: { label: 'Events', description: 'Ceremonial schedule and timings' },
  venues: { label: 'Venues', description: 'Venue addresses and Google Maps directions' },
  gallery: { label: 'Photo Gallery', description: 'Moments & Photographs detail cards' },
  rsvp: { label: 'Guest Registration', description: 'Public guest attendance response form' },
  gifts: { label: 'Gift Contributions', description: 'Blessings and UPI gift checkout' },
  sponsors: { label: 'Wedding Partners', description: 'Sponsors, logos, and special offers' },
};

/**
 * Safely normalizes saved sectionOrder for backward compatibility with older invitations.
 */
export function normalizeSectionOrder(savedOrder?: string[] | null): InvitationSectionKey[] {
  if (!Array.isArray(savedOrder) || savedOrder.length === 0) {
    return [...DEFAULT_SECTION_ORDER];
  }
  const validKeys = new Set<InvitationSectionKey>(DEFAULT_SECTION_ORDER);
  const result: InvitationSectionKey[] = [];
  for (const key of savedOrder) {
    if (validKeys.has(key as InvitationSectionKey) && !result.includes(key as InvitationSectionKey)) {
      result.push(key as InvitationSectionKey);
    }
  }
  for (const fallbackKey of DEFAULT_SECTION_ORDER) {
    if (!result.includes(fallbackKey)) {
      result.push(fallbackKey);
    }
  }
  return result;
}

/**
 * Safely resolves section visibility, defaulting every omitted section to true.
 */
export function isSectionVisible(
  visibility: SectionVisibilityMap | undefined | null,
  key: InvitationSectionKey
): boolean {
  if (!visibility || visibility[key] === undefined) return true;
  return visibility[key] !== false;
}
