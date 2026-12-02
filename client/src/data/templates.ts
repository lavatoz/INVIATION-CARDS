export type TemplateCategory =
  | 'All'
  | 'Traditional Kerala'
  | 'Royal Heritage'
  | 'Modern Minimal'
  | 'Floral & Botanical'
  | 'Reception & Evening';

export type HeroLayoutStyle =
  | 'editorial-framed'
  | 'mughal-arch'
  | 'cinematic-dark'
  | 'split-editorial'
  | 'typographic-poster'
  | 'ceremonial-scroll';

export type EventLayoutStyle =
  | 'timeline-rail'
  | 'grid-cards'
  | 'editorial-rows'
  | 'staggered-cards'
  | 'minimal-list';

export type OrnamentStyle = 'kasavu-arch' | 'botanical-leaf' | 'swiss-hairline' | 'evening-star' | 'sacred-lamp';

export interface TemplatePalette {
  background: string;
  surface: string;
  primary: string;
  accent: string;
  text: string;
  mutedText: string;
  border: string;
  isDark?: boolean;
}

export interface InvitationTemplateConfig {
  id: string;
  name: string;
  tagline: string;
  category: Exclude<TemplateCategory, 'All'>;
  featured: boolean;
  isPublished: boolean;
  fontPairing: 'cormorant-lato' | 'playfair-jakarta';
  heroLayout: HeroLayoutStyle;
  eventLayout: EventLayoutStyle;
  ornament: OrnamentStyle;
  palette: TemplatePalette;
  defaultSectionOrder: string[];
  sampleData: {
    titleEn: string;
    titleMl: string;
    groomNameEn: string;
    groomNameMl: string;
    brideNameEn: string;
    brideNameMl: string;
    dateDisplay: string;
    timeDisplay: string;
    venueName: string;
    city: string;
    storySnippet: string;
    events: Array<{
      title: string;
      time: string;
      venue: string;
      dressCode?: string;
    }>;
  };
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'All',
  'Traditional Kerala',
  'Royal Heritage',
  'Floral & Botanical',
  'Modern Minimal',
  'Reception & Evening',
];

export const WEDDING_TEMPLATES: InvitationTemplateConfig[] = [
  {
    id: 'forest-editorial',
    name: 'Swiss Forest Editorial',
    tagline: 'Architectural double-rule framing with deep forest green & Malayalam crest',
    category: 'Traditional Kerala',
    featured: true,
    isPublished: true,
    fontPairing: 'cormorant-lato',
    heroLayout: 'editorial-framed',
    eventLayout: 'timeline-rail',
    ornament: 'swiss-hairline',
    palette: {
      background: '#F8F5ED',
      surface: '#F2EBDE',
      primary: '#183D32',
      accent: '#B68D40',
      text: '#292C27',
      mutedText: '#5E635B',
      border: '#D5C4A6',
    },
    defaultSectionOrder: ['hero', 'couple', 'story', 'family', 'events', 'venues', 'gallery', 'rsvp', 'gifts', 'sponsors'],
    sampleData: {
      titleEn: 'The Wedding of',
      titleMl: 'ശുഭവിവാഹം',
      groomNameEn: 'Siddharth Menon',
      groomNameMl: 'സിദ്ധാർത്ഥ് മേനോൻ',
      brideNameEn: 'Meenakshi Nair',
      brideNameMl: 'മീനാക്ഷി നായർ',
      dateDisplay: 'Sunday, 24 December 2026',
      timeDisplay: 'Muhurtham · 10:30 AM – 11:15 AM',
      venueName: 'Durbar Hall Heritage Grounds',
      city: 'Kochi, Kerala',
      storySnippet: 'Two paths shaped by coastal rains and family blessings now converge in timeless union.',
      events: [
        { title: 'Madhuramveppu & Sangeet', time: 'Dec 23 · 6:30 PM', venue: 'Lakeview Courtyard', dressCode: 'Kasavu & Emerald' },
        { title: 'Muhurtham Ceremony', time: 'Dec 24 · 10:30 AM', venue: 'Durbar Hall Mandapam', dressCode: 'Traditional Kerala' },
        { title: 'Wedding Sadhya & Reception', time: 'Dec 24 · 12:30 PM', venue: 'Grand Pavilion', dressCode: 'Formal / Ethnic' },
      ],
    },
  },
  {
    id: 'royal-sand-ivory',
    name: 'Kasavu Heritage Arch',
    tagline: 'Ornate arched frame with warm kasavu gold filigree & symmetrical ceremony cards',
    category: 'Royal Heritage',
    featured: true,
    isPublished: true,
    fontPairing: 'playfair-jakarta',
    heroLayout: 'mughal-arch',
    eventLayout: 'grid-cards',
    ornament: 'kasavu-arch',
    palette: {
      background: '#FCF8F0',
      surface: '#F5EAD6',
      primary: '#7A5228',
      accent: '#C59B38',
      text: '#2E2419',
      mutedText: '#6E5D4B',
      border: '#DEC79A',
    },
    defaultSectionOrder: ['hero', 'couple', 'story', 'events', 'venues', 'family', 'gallery', 'rsvp', 'gifts', 'sponsors'],
    sampleData: {
      titleEn: 'Together With Their Families',
      titleMl: 'സ്നേഹപൂർവ്വം ക്ഷണിക്കുന്നു',
      groomNameEn: 'Aarav Varma',
      groomNameMl: 'ആരവ് വർമ്മ',
      brideNameEn: 'Devika Thampi',
      brideNameMl: 'ദേവിക തമ്പി',
      dateDisplay: 'Saturday, 14 November 2026',
      timeDisplay: 'Auspicious Hour · 9:45 AM',
      venueName: 'Kowdiar Heritage Palace',
      city: 'Thiruvananthapuram, Kerala',
      storySnippet: 'Honoring generations of tradition as we begin our sacred journey together.',
      events: [
        { title: 'Mehendi & Haldi', time: 'Nov 13 · 4:00 PM', venue: 'Palace Verandah', dressCode: 'Mustard & Ivory' },
        { title: 'Kalyanam & Thaali', time: 'Nov 14 · 9:45 AM', venue: 'Main Mandapam', dressCode: 'Royal Kasavu' },
      ],
    },
  },
  {
    id: 'botanical-split',
    name: 'Malabar Botanical Suite',
    tagline: 'Split editorial canvas with botanical motifs & staggered celebration cards',
    category: 'Floral & Botanical',
    featured: true,
    isPublished: true,
    fontPairing: 'cormorant-lato',
    heroLayout: 'split-editorial',
    eventLayout: 'staggered-cards',
    ornament: 'botanical-leaf',
    palette: {
      background: '#F7F8F4',
      surface: '#EBF0E6',
      primary: '#2F4F3E',
      accent: '#9E7B4F',
      text: '#232B25',
      mutedText: '#5A665E',
      border: '#C6D3C1',
    },
    defaultSectionOrder: ['hero', 'story', 'couple', 'events', 'gallery', 'venues', 'family', 'rsvp', 'gifts', 'sponsors'],
    sampleData: {
      titleEn: 'Celebration of Love',
      titleMl: 'സ്നേഹസംഗമം',
      groomNameEn: 'Rohan Kurian',
      groomNameMl: 'റോഹൻ കുര്യൻ',
      brideNameEn: 'Anna Varghese',
      brideNameMl: 'അന്ന വർഗീസ്',
      dateDisplay: 'Saturday, 12 December 2026',
      timeDisplay: 'Holy Matrimony · 11:00 AM',
      venueName: 'St. Mary’s Basilica & Estate',
      city: 'Kottayam, Kerala',
      storySnippet: 'Surrounded by misty hills, lush spice gardens, and everyone we hold dear.',
      events: [
        { title: 'Betrothal Blessing', time: 'Dec 11 · 5:00 PM', venue: 'Garden Chapel', dressCode: 'Sage & Cream' },
        { title: 'Wedding Mass', time: 'Dec 12 · 11:00 AM', venue: 'St. Mary’s Basilica', dressCode: 'Pastel Formal' },
        { title: 'Garden Reception', time: 'Dec 12 · 6:30 PM', venue: 'Backwater Lawns', dressCode: 'Cocktail Ethnic' },
      ],
    },
  },
  {
    id: 'midnight-kerala',
    name: 'Velvet Evening Gala',
    tagline: 'Dramatic charcoal-velvet backdrop with champagne gold typography & split rows',
    category: 'Reception & Evening',
    featured: false,
    isPublished: true,
    fontPairing: 'playfair-jakarta',
    heroLayout: 'cinematic-dark',
    eventLayout: 'editorial-rows',
    ornament: 'evening-star',
    palette: {
      background: '#1E211D',
      surface: '#282C26',
      primary: '#E8DDC8',
      accent: '#D4AF37',
      text: '#F8F5ED',
      mutedText: '#B7B3A8',
      border: '#434840',
      isDark: true,
    },
    defaultSectionOrder: ['hero', 'couple', 'events', 'venues', 'gallery', 'story', 'family', 'rsvp', 'gifts', 'sponsors'],
    sampleData: {
      titleEn: 'An Evening of Celebration',
      titleMl: 'വിവാഹ സത്കാരം',
      groomNameEn: 'Zayd Rahman',
      groomNameMl: 'സൈദ് റഹ്മാൻ',
      brideNameEn: 'Ayesha Kareem',
      brideNameMl: 'ആയിഷ കരീം',
      dateDisplay: 'Friday, 18 December 2026',
      timeDisplay: 'Nikah · 5:00 PM · Gala Dinner · 7:30 PM',
      venueName: 'Grand Bolgatty Waterfront',
      city: 'Ernakulam, Kerala',
      storySnippet: 'Under starlit waters and candlelight, join us for an unforgettable evening.',
      events: [
        { title: 'Nikah Ceremony', time: 'Dec 18 · 5:00 PM', venue: 'Waterfront Pavilion', dressCode: 'Black & Gold' },
        { title: 'Candlelight Reception', time: 'Dec 18 · 7:30 PM', venue: 'Bolgatty Ballroom', dressCode: 'Evening Couture' },
      ],
    },
  },
  {
    id: 'modern-minimal',
    name: 'Minimalist Typographic',
    tagline: 'Oversized editorial display serif, generous whitespace & crisp hairline schedule',
    category: 'Modern Minimal',
    featured: false,
    isPublished: true,
    fontPairing: 'playfair-jakarta',
    heroLayout: 'typographic-poster',
    eventLayout: 'minimal-list',
    ornament: 'swiss-hairline',
    palette: {
      background: '#FFFFFF',
      surface: '#F7F6F2',
      primary: '#1C1C1A',
      accent: '#8B7355',
      text: '#1C1C1A',
      mutedText: '#6B6A65',
      border: '#E4E2DC',
    },
    defaultSectionOrder: ['hero', 'couple', 'events', 'venues', 'story', 'gallery', 'rsvp', 'family', 'gifts', 'sponsors'],
    sampleData: {
      titleEn: 'Save the Date',
      titleMl: 'വിവാഹ ക്ഷണം',
      groomNameEn: 'Karthik',
      groomNameMl: 'കാർത്തിക്',
      brideNameEn: 'Nandana',
      brideNameMl: 'നന്ദന',
      dateDisplay: '09 · 01 · 2027',
      timeDisplay: '10:15 AM Onwards',
      venueName: 'Taj Malabar Resort',
      city: 'Willingdon Island, Kochi',
      storySnippet: 'Less noise, more presence. Join us by the harbor as we say I do.',
      events: [
        { title: 'Ceremony by the Sea', time: 'Jan 09 · 10:15 AM', venue: 'Harbor Lawn' },
        { title: 'Sunset Cocktails', time: 'Jan 09 · 5:30 PM', venue: 'Jetty Deck' },
      ],
    },
  },
  {
    id: 'temple-mandapam',
    name: 'Sacred Mandapam Scroll',
    tagline: 'Traditional Kerala invitation scroll with auspicious lamp crest & bilingual plaque',
    category: 'Traditional Kerala',
    featured: false,
    isPublished: true,
    fontPairing: 'cormorant-lato',
    heroLayout: 'ceremonial-scroll',
    eventLayout: 'timeline-rail',
    ornament: 'sacred-lamp',
    palette: {
      background: '#FAF3E3',
      surface: '#F2E5C6',
      primary: '#5C2018',
      accent: '#C9962B',
      text: '#2B1D16',
      mutedText: '#6A5344',
      border: '#D9BC82',
    },
    defaultSectionOrder: ['hero', 'family', 'couple', 'events', 'venues', 'story', 'gallery', 'rsvp', 'gifts', 'sponsors'],
    sampleData: {
      titleEn: 'Subha Vivaham',
      titleMl: 'ശുഭവിവാഹ മംഗളപത്രം',
      groomNameEn: 'Vishnu Prasad',
      groomNameMl: 'വിഷ്ണു പ്രസാദ്',
      brideNameEn: 'Lakshmi Devi',
      brideNameMl: 'ലക്ഷ്മി ദേവി',
      dateDisplay: 'Sunday, 31 January 2027',
      timeDisplay: 'Shubha Muhurtham · 9:15 AM',
      venueName: 'Sree Krishna Temple Auditorium',
      city: 'Guruvayur, Kerala',
      storySnippet: 'With the blessings of elders and the divine, we cordially invite your family.',
      events: [
        { title: 'Aacharam & Welcome', time: 'Jan 31 · 8:30 AM', venue: 'Temple Mandapam', dressCode: 'Mundu & Set Saree' },
        { title: 'Muhurtham', time: 'Jan 31 · 9:15 AM', venue: 'Sanctum Courtyard', dressCode: 'Traditional' },
        { title: 'Vivaha Sadhya', time: 'Jan 31 · 11:30 AM', venue: 'Oottupura Hall' },
      ],
    },
  },
];

export function getTemplateById(id?: string | null): InvitationTemplateConfig {
  if (!id) return WEDDING_TEMPLATES[0];
  return WEDDING_TEMPLATES.find((t) => t.id === id) || WEDDING_TEMPLATES[0];
}
