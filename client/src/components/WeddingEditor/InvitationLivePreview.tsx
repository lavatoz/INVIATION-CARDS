import React, { useState } from 'react';
import {
  Monitor,
  Smartphone,
  MapPin,
  Clock,
  Heart,
  Users,
  Gift,
  Award,
  Camera,
} from 'lucide-react';
import {
  CoupleDetails,
  FamilyMember,
  WeddingEvent,
  WeddingVenue,
  PublicMediaItem,
  WeddingSponsor,
  InvitationSectionKey,
  SectionVisibilityMap,
} from '../../types';
import { getTemplateById } from '../../data/templates';
import { isSectionVisible, normalizeSectionOrder } from '../../data/sectionConfig';
import { InvitationHeroView } from '../Invitation/InvitationHeroView';
import { resolveMediaUrl } from '../../services/api';

interface InvitationLivePreviewProps {
  titleEn: string;
  titleMl?: string;
  weddingDate?: string;
  coupleDetails?: Partial<CoupleDetails>;
  familyMembers: FamilyMember[];
  events: WeddingEvent[];
  venues: WeddingVenue[];
  media?: PublicMediaItem[];
  sponsors?: WeddingSponsor[];
  enableGifts?: boolean;
  giftHeadingEn?: string;
  theme: string;
  fontPairing: string;
  accentColor?: string;
  sectionVisibility?: SectionVisibilityMap;
  sectionOrder?: InvitationSectionKey[];
}

export const InvitationLivePreview: React.FC<InvitationLivePreviewProps> = ({
  titleEn,
  titleMl,
  weddingDate,
  coupleDetails,
  familyMembers,
  events,
  venues,
  media = [],
  sponsors = [],
  enableGifts = false,
  giftHeadingEn = 'A Gift From the Heart',
  theme,
  fontPairing,
  accentColor,
  sectionVisibility,
  sectionOrder,
}) => {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('mobile');
  const [lang, setLang] = useState<'en' | 'ml'>('en');

  const template = getTemplateById(theme);
  const palette = accentColor ? { ...template.palette, accent: accentColor } : template.palette;
  const headingFont =
    fontPairing === 'playfair-jakarta'
      ? '"Playfair Display", Georgia, serif'
      : '"Cormorant Garamond", Georgia, serif';

  const t = (en?: string | null, ml?: string | null, fallback: string = '') =>
    lang === 'ml' ? ml?.trim() || en?.trim() || fallback : en?.trim() || ml?.trim() || fallback;

  const groomName = t(coupleDetails?.partner1NameEn, coupleDetails?.partner1NameMl, 'Groom');
  const brideName = t(coupleDetails?.partner2NameEn, coupleDetails?.partner2NameMl, 'Bride');
  const pageTitle = t(titleEn, titleMl, `${groomName} & ${brideName}`);

  const formattedDate = weddingDate
    ? new Date(weddingDate).toLocaleDateString(lang === 'ml' ? 'ml-IN' : 'en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : lang === 'ml'
    ? 'തീയതി ഉടൻ അറിയിക്കും'
    : 'Date to be announced';

  const daysLeft = weddingDate
    ? Math.ceil((new Date(weddingDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const orderedSections = normalizeSectionOrder(sectionOrder);
  const activeSponsors = sponsors.filter((s) => s.isActive);

  const renderSection = (key: InvitationSectionKey) => {
    if (!isSectionVisible(sectionVisibility, key)) return null;

    switch (key) {
      case 'groom':
        return (
          <div
            key="groom"
            className="p-4 rounded-sm border space-y-1.5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <span
              className="text-[9px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded border inline-block"
              style={{ borderColor: palette.border, color: palette.primary }}
            >
              {lang === 'ml' ? 'വരൻ' : 'The Groom'}
            </span>
            <h4 className="text-lg font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
              {groomName}
            </h4>
            {t(coupleDetails?.partner1TitleEn, coupleDetails?.partner1TitleMl) && (
              <p className="text-[11px] font-semibold uppercase" style={{ color: palette.text }}>
                {t(coupleDetails?.partner1TitleEn, coupleDetails?.partner1TitleMl)}
              </p>
            )}
            {t(coupleDetails?.partner1BioEn, coupleDetails?.partner1BioMl) && (
              <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
                {t(coupleDetails?.partner1BioEn, coupleDetails?.partner1BioMl)}
              </p>
            )}
          </div>
        );

      case 'bride':
        return (
          <div
            key="bride"
            className="p-4 rounded-sm border space-y-1.5"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <span
              className="text-[9px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 rounded border inline-block"
              style={{ borderColor: palette.border, color: palette.primary }}
            >
              {lang === 'ml' ? 'വധു' : 'The Bride'}
            </span>
            <h4 className="text-lg font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
              {brideName}
            </h4>
            {t(coupleDetails?.partner2TitleEn, coupleDetails?.partner2TitleMl) && (
              <p className="text-[11px] font-semibold uppercase" style={{ color: palette.text }}>
                {t(coupleDetails?.partner2TitleEn, coupleDetails?.partner2TitleMl)}
              </p>
            )}
            {t(coupleDetails?.partner2BioEn, coupleDetails?.partner2BioMl) && (
              <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
                {t(coupleDetails?.partner2BioEn, coupleDetails?.partner2BioMl)}
              </p>
            )}
          </div>
        );

      case 'story':
        if (!t(coupleDetails?.storyEn, coupleDetails?.storyMl)) return null;
        return (
          <div
            key="story"
            className="p-5 rounded-sm border text-center space-y-2"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <Heart className="w-4 h-4 mx-auto" style={{ color: palette.accent }} />
            <h4 className="text-lg font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
              {lang === 'ml' ? 'ഞങ്ങളുടെ കഥ' : 'Our Story'}
            </h4>
            <p className="text-xs italic leading-relaxed" style={{ color: palette.mutedText }}>
              "{t(coupleDetails?.storyEn, coupleDetails?.storyMl)}"
            </p>
          </div>
        );

      case 'family':
        if (familyMembers.length === 0) return null;
        return (
          <div key="family" className="space-y-2.5">
            <h4
              className="text-lg font-bold text-center flex items-center justify-center space-x-1.5"
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              <Users className="w-4 h-4" style={{ color: palette.accent }} />
              <span>{lang === 'ml' ? 'കുടുംബാംഗങ്ങൾ' : 'Family & Elders'}</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {familyMembers.slice(0, 6).map((fam) => (
                <div
                  key={fam.id}
                  className="p-2.5 rounded-sm border flex justify-between items-center text-xs"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <span className="font-semibold" style={{ color: palette.text }}>
                    {t(fam.nameEn, fam.nameMl)}
                  </span>
                  <span className="text-[10px] font-mono" style={{ color: palette.accent }}>
                    {t(fam.relationEn, fam.relationMl)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'events':
        if (events.length === 0) return null;
        return (
          <div key="events" className="space-y-2.5">
            <h4
              className="text-lg font-bold text-center"
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {lang === 'ml' ? 'വിവാഹ ചടങ്ങുകൾ' : 'Ceremonial Events'}
            </h4>
            <div
              className={
                template.eventLayout === 'grid-cards' || template.eventLayout === 'staggered-cards'
                  ? `grid ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5`
                  : 'space-y-2.5'
              }
            >
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-sm border space-y-1 text-xs"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
                      {t(ev.titleEn, ev.titleMl)}
                    </span>
                    <span className="text-[10px] font-mono inline-flex items-center space-x-1" style={{ color: palette.accent }}>
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(ev.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </span>
                  </div>
                  {ev.venue && (
                    <p className="text-[11px]" style={{ color: palette.mutedText }}>
                      {t(ev.venue.nameEn, ev.venue.nameMl)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'venues':
        if (venues.length === 0) return null;
        return (
          <div key="venues" className="space-y-2.5">
            <h4
              className="text-lg font-bold text-center"
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {lang === 'ml' ? 'വിവാഹ വേദി' : 'Location & Venues'}
            </h4>
            {venues.map((v) => (
              <div
                key={v.id}
                className="p-3.5 rounded-sm border flex items-center justify-between gap-3 text-xs"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <div>
                  <p className="font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
                    {t(v.nameEn, v.nameMl)}
                  </p>
                  <p className="text-[11px]" style={{ color: palette.mutedText }}>
                    {t(v.addressEn, v.addressMl)}
                    {v.district ? `, ${v.district}` : ''}
                  </p>
                </div>
                {v.googleMapsUrl && (
                  <span
                    className="px-2.5 py-1 rounded-sm text-[10px] font-semibold inline-flex items-center space-x-1 flex-shrink-0"
                    style={{ backgroundColor: palette.primary, color: palette.background }}
                  >
                    <MapPin className="w-3 h-3" />
                    <span>Maps</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case 'gallery':
        if (media.length === 0) return null;
        return (
          <div key="gallery" className="space-y-2.5">
            <h4
              className="text-lg font-bold text-center flex items-center justify-center space-x-1.5"
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              <Camera className="w-4 h-4" style={{ color: palette.accent }} />
              <span>{lang === 'ml' ? 'മനോഹര നിമിഷങ്ങൾ' : 'Moments & Photographs'}</span>
            </h4>
            <div className={`grid ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5`}>
              {media.slice(0, 4).map((m, idx) => (
                <div
                  key={m.id}
                  className="p-2.5 rounded-sm border flex items-center space-x-2.5"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <img
                    src={resolveMediaUrl(m.url)}
                    alt={t(m.captionEn, m.captionMl, `Photo ${idx + 1}`)}
                    className="w-12 h-12 rounded-sm object-contain bg-white border flex-shrink-0"
                    style={{ borderColor: palette.border }}
                  />
                  <span className="text-xs font-semibold truncate" style={{ color: palette.primary }}>
                    {t(m.captionEn, m.captionMl, `Moment ${idx + 1}`)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'rsvp':
        return (
          <div
            key="rsvp"
            className="p-4 rounded-sm border text-center space-y-1.5 text-xs"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <p className="font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
              {lang === 'ml' ? 'ഞങ്ങളോടൊപ്പം പങ്കുചേരൂ' : "We'd Love to Have You With Us"}
            </p>
            <p className="text-[11px]" style={{ color: palette.mutedText }}>
              Guest Attendance Form (Bride Side · Groom Side · Common Friend)
            </p>
          </div>
        );

      case 'gifts':
        if (!enableGifts) return null;
        return (
          <div
            key="gifts"
            className="p-4 rounded-sm border text-center space-y-1.5 text-xs"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <Gift className="w-4 h-4 mx-auto" style={{ color: palette.accent }} />
            <p className="font-bold" style={{ fontFamily: headingFont, color: palette.primary }}>
              {giftHeadingEn}
            </p>
            <p className="text-[11px]" style={{ color: palette.mutedText }}>
              UPI Gift Contributions Active
            </p>
          </div>
        );

      case 'sponsors':
        if (activeSponsors.length === 0) return null;
        return (
          <div key="sponsors" className="space-y-2.5">
            <h4
              className="text-lg font-bold text-center flex items-center justify-center space-x-1.5"
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              <Award className="w-4 h-4" style={{ color: palette.accent }} />
              <span>{lang === 'ml' ? 'ഞങ്ങളുടെ വിവാഹ പങ്കാളികൾ' : 'Our Wedding Partners'}</span>
            </h4>
            <div className={`grid ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5`}>
              {activeSponsors.map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-sm border flex items-center space-x-2.5 text-xs"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  {s.logoUrl ? (
                    <img
                      src={resolveMediaUrl(s.logoUrl)}
                      alt={s.nameEn}
                      className="w-10 h-10 object-contain rounded border bg-white p-0.5 flex-shrink-0"
                    />
                  ) : (
                    <div
                      className="w-10 h-10 rounded border flex items-center justify-center font-bold flex-shrink-0"
                      style={{ borderColor: palette.border, color: palette.primary }}
                    >
                      {s.nameEn.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold truncate" style={{ color: palette.primary }}>
                      {t(s.nameEn, s.nameMl)}
                    </p>
                    <p className="text-[10px] font-mono truncate" style={{ color: palette.mutedText }}>
                      {s.category || s.sponsorType}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bg-ivory-surface border border-sand-border rounded-sm overflow-hidden shadow-sm">
      {/* Preview Toolbar */}
      <div className="px-3.5 py-2.5 bg-sand/30 border-b border-sand-border flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-forest">
            Live Preview · {template.name}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Language Switch */}
          <div className="inline-flex rounded-sm border border-sand-border bg-ivory p-0.5 text-[10px] font-semibold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded-sm ${lang === 'en' ? 'bg-forest text-ivory' : 'text-charcoal'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('ml')}
              className={`px-2 py-0.5 rounded-sm font-malayalam ${
                lang === 'ml' ? 'bg-forest text-ivory' : 'text-charcoal'
              }`}
            >
              മലയാളം
            </button>
          </div>

          {/* Device Switch */}
          <div className="inline-flex rounded-sm border border-sand-border bg-ivory p-0.5">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              className={`p-1 rounded-sm ${
                device === 'desktop' ? 'bg-forest text-ivory' : 'text-charcoal-muted'
              }`}
              title="Desktop Preview"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={`p-1 rounded-sm ${
                device === 'mobile' ? 'bg-forest text-ivory' : 'text-charcoal-muted'
              }`}
              title="Mobile Preview"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Preview Frame */}
      <div className="p-3 sm:p-4 bg-sand/20 flex justify-center max-h-[75vh] overflow-y-auto">
        <div
          className={`transition-all duration-300 border shadow-lg rounded-sm overflow-hidden ${
            device === 'mobile' ? 'w-full max-w-[360px]' : 'w-full'
          }`}
          style={{
            backgroundColor: palette.background,
            color: palette.text,
            borderColor: palette.border,
          }}
        >
          <InvitationHeroView
            template={template}
            accentColor={accentColor}
            fontPairing={fontPairing}
            lang={lang}
            groomName={groomName}
            brideName={brideName}
            pageTitle={pageTitle}
            formattedDate={formattedDate}
            daysLeft={daysLeft}
            venueCity={venues[0]?.district ? `${venues[0].district}, ${venues[0].state || 'Kerala'}` : undefined}
            storySnippet={t(coupleDetails?.storyEn, coupleDetails?.storyMl)}
            compact
          />

          <div className="p-4 sm:p-6 space-y-5">
            {orderedSections.map((key) => renderSection(key))}
          </div>
        </div>
      </div>
    </div>
  );
};
