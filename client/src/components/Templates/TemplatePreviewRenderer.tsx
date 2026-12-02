import React from 'react';
import { Calendar, MapPin, Clock, Sparkles } from 'lucide-react';
import { InvitationTemplateConfig, OrnamentStyle } from '../../data/templates';

interface TemplatePreviewRendererProps {
  template: InvitationTemplateConfig;
  mode?: 'thumbnail' | 'full';
  device?: 'desktop' | 'mobile';
  overrideData?: {
    titleEn?: string;
    titleMl?: string;
    groomNameEn?: string;
    groomNameMl?: string;
    brideNameEn?: string;
    brideNameMl?: string;
    dateDisplay?: string;
    venueName?: string;
    city?: string;
    storySnippet?: string;
    accentColor?: string;
    fontPairing?: 'cormorant-lato' | 'playfair-jakarta';
    events?: Array<{
      title: string;
      time: string;
      venue: string;
      dressCode?: string;
    }>;
  };
}

const OrnamentIcon: React.FC<{ style: OrnamentStyle; color: string; accent: string }> = ({
  style,
  color,
  accent,
}) => {
  if (style === 'kasavu-arch') {
    return (
      <svg viewBox="0 0 120 36" className="w-24 h-7 mx-auto" fill="none">
        <path d="M10 30 Q60 2 110 30" stroke={accent} strokeWidth="1.5" />
        <path d="M22 30 Q60 10 98 30" stroke={color} strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="60" cy="14" r="3.5" fill={accent} />
      </svg>
    );
  }
  if (style === 'botanical-leaf') {
    return (
      <svg viewBox="0 0 100 32" className="w-20 h-6 mx-auto" fill="none">
        <path d="M20 20 C35 8, 45 8, 50 20 C55 8, 65 8, 80 20" stroke={color} strokeWidth="1.4" />
        <path d="M50 6 L50 26" stroke={accent} strokeWidth="1.2" />
        <circle cx="50" cy="6" r="2.2" fill={accent} />
      </svg>
    );
  }
  if (style === 'sacred-lamp') {
    return (
      <svg viewBox="0 0 80 36" className="w-16 h-7 mx-auto" fill="none">
        <path d="M40 4 C43 9, 43 13, 40 16 C37 13, 37 9, 40 4 Z" fill={accent} />
        <path d="M26 20 L54 20 L48 26 L32 26 Z" stroke={color} strokeWidth="1.4" fill="none" />
        <line x1="20" y1="31" x2="60" y2="31" stroke={accent} strokeWidth="1.2" />
      </svg>
    );
  }
  if (style === 'evening-star') {
    return (
      <div className="flex items-center justify-center space-x-2">
        <span className="w-8 h-[1px]" style={{ backgroundColor: accent }} />
        <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
        <span className="w-8 h-[1px]" style={{ backgroundColor: accent }} />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center space-x-2">
      <span className="w-10 h-[1px]" style={{ backgroundColor: color }} />
      <span className="w-1.5 h-1.5 rotate-45" style={{ backgroundColor: accent }} />
      <span className="w-10 h-[1px]" style={{ backgroundColor: color }} />
    </div>
  );
};

export const TemplatePreviewRenderer: React.FC<TemplatePreviewRendererProps> = ({
  template,
  mode = 'thumbnail',
  device = 'desktop',
  overrideData,
}) => {
  const { palette: basePalette, sampleData, heroLayout, eventLayout, ornament } = template;
  const palette = overrideData?.accentColor
    ? { ...basePalette, accent: overrideData.accentColor }
    : basePalette;
  const fontPairing = overrideData?.fontPairing || template.fontPairing;
  const titleEn = overrideData?.titleEn || sampleData.titleEn;
  const titleMl = overrideData?.titleMl || sampleData.titleMl;
  const groom = overrideData?.groomNameEn || sampleData.groomNameEn;
  const groomMl = overrideData?.groomNameMl || sampleData.groomNameMl;
  const bride = overrideData?.brideNameEn || sampleData.brideNameEn;
  const brideMl = overrideData?.brideNameMl || sampleData.brideNameMl;
  const dateDisplay = overrideData?.dateDisplay || sampleData.dateDisplay;
  const venueName = overrideData?.venueName || sampleData.venueName;
  const city = overrideData?.city || sampleData.city;
  const story = overrideData?.storySnippet || sampleData.storySnippet;
  const displayEvents =
    overrideData?.events && overrideData.events.length > 0
      ? overrideData.events
      : sampleData.events;

  const headingFont =
    fontPairing === 'playfair-jakarta'
      ? '"Playfair Display", Georgia, serif'
      : '"Cormorant Garamond", Georgia, serif';

  const bodyFont =
    fontPairing === 'playfair-jakarta'
      ? '"Plus Jakarta Sans", sans-serif'
      : '"Lato", sans-serif';

  const isThumb = mode === 'thumbnail';
  const isMobile = device === 'mobile';

  return (
    <div
      className="w-full overflow-hidden select-none transition-colors duration-300"
      style={{
        backgroundColor: palette.background,
        color: palette.text,
        fontFamily: bodyFont,
      }}
    >
      {/* --- HERO SECTION (6 STRUCTURALLY DISTINCT LAYOUTS) --- */}
      {heroLayout === 'editorial-framed' && (
        <div className={isThumb ? 'p-4' : 'p-6 sm:p-10'}>
          <div
            className="border p-4 sm:p-8 text-center relative"
            style={{ borderColor: palette.border, backgroundColor: palette.surface }}
          >
            <div
              className="border p-4 sm:p-6 space-y-2.5"
              style={{ borderColor: palette.primary }}
            >
              <div
                className="w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-malayalam font-bold"
                style={{ backgroundColor: palette.primary, color: palette.background }}
              >
                വി
              </div>
              <p
                className="text-[10px] uppercase tracking-[0.22em] font-semibold"
                style={{ color: palette.primary }}
              >
                {titleEn} · <span className="font-malayalam">{titleMl}</span>
              </p>
              <h3
                className={isThumb ? 'text-2xl leading-tight font-semibold' : 'text-3xl sm:text-5xl leading-tight font-semibold'}
                style={{ fontFamily: headingFont, color: palette.primary }}
              >
                {groom}
                <span className="block text-base italic font-normal my-0.5" style={{ color: palette.accent }}>
                  &amp;
                </span>
                {bride}
              </h3>
              <OrnamentIcon style={ornament} color={palette.primary} accent={palette.accent} />
              <div
                className="pt-2 border-t text-[10px] uppercase tracking-wider flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
                style={{ borderColor: palette.border, color: palette.mutedText }}
              >
                <span>{dateDisplay}</span>
                <span>•</span>
                <span>{city}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {heroLayout === 'mughal-arch' && (
        <div className={isThumb ? 'p-4 text-center' : 'p-6 sm:p-10 text-center'}>
          <div
            className="mx-auto max-w-md border-2 p-5 sm:p-8 relative"
            style={{
              borderColor: palette.accent,
              backgroundColor: palette.surface,
              borderTopLeftRadius: '999px',
              borderTopRightRadius: '999px',
            }}
          >
            <div className="pt-3 space-y-2.5">
              <OrnamentIcon style={ornament} color={palette.primary} accent={palette.accent} />
              <p
                className="text-[10px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: palette.accent }}
              >
                {titleEn}
              </p>
              <h3
                className={isThumb ? 'text-2xl font-bold' : 'text-3xl sm:text-4xl font-bold'}
                style={{ fontFamily: headingFont, color: palette.primary }}
              >
                {groom} &amp; {bride}
              </h3>
              <p className="font-malayalam text-xs" style={{ color: palette.mutedText }}>
                {groomMl} &amp; {brideMl}
              </p>
              <div
                className="inline-block px-3 py-1 text-[10px] uppercase tracking-widest border mt-1"
                style={{
                  borderColor: palette.accent,
                  backgroundColor: palette.background,
                  color: palette.primary,
                }}
              >
                {dateDisplay}
              </div>
            </div>
          </div>
        </div>
      )}

      {heroLayout === 'split-editorial' && (
        <div
          className={`grid ${isThumb || isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'} gap-0 border-b`}
          style={{ borderColor: palette.border }}
        >
          <div
            className={`${isThumb || isMobile ? 'p-5' : 'md:col-span-5 p-8'} flex flex-col items-center justify-center text-center`}
            style={{ backgroundColor: palette.primary, color: palette.background }}
          >
            <div
              className="w-20 h-24 rounded-t-full border flex flex-col items-center justify-center mb-2"
              style={{ borderColor: palette.accent }}
            >
              <span className="text-lg font-serif italic" style={{ fontFamily: headingFont }}>
                {groom.charAt(0)}&amp;{bride.charAt(0)}
              </span>
              <span className="text-[9px] uppercase tracking-widest opacity-80">2026</span>
            </div>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-90">{city}</p>
          </div>
          <div className={`${isThumb || isMobile ? 'p-5' : 'md:col-span-7 p-8'} space-y-2.5 flex flex-col justify-center`}>
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold" style={{ color: palette.accent }}>
              {titleEn} · <span className="font-malayalam">{titleMl}</span>
            </span>
            <h3
              className={isThumb ? 'text-2xl font-semibold leading-snug' : 'text-3xl sm:text-4xl font-semibold leading-snug'}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groom} <span className="italic font-normal">&amp;</span> {bride}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
              {story}
            </p>
            <div className="flex items-center space-x-2 text-[11px] font-medium pt-1" style={{ color: palette.primary }}>
              <Calendar className="w-3.5 h-3.5" />
              <span>{dateDisplay}</span>
            </div>
          </div>
        </div>
      )}

      {heroLayout === 'cinematic-dark' && (
        <div
          className={`${isThumb ? 'p-5' : 'p-8 sm:p-12'} text-center relative`}
          style={{
            background: `radial-gradient(circle at top, #31352E 0%, ${palette.background} 75%)`,
          }}
        >
          <div className="space-y-3 max-w-lg mx-auto">
            <OrnamentIcon style={ornament} color={palette.primary} accent={palette.accent} />
            <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: palette.accent }}>
              {titleEn}
            </p>
            <h3
              className={isThumb ? 'text-2xl font-bold tracking-wide' : 'text-4xl sm:text-5xl font-bold tracking-wide'}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groom} <span className="italic font-normal" style={{ color: palette.accent }}>&amp;</span> {bride}
            </h3>
            <p className="font-malayalam text-xs opacity-80" style={{ color: palette.mutedText }}>
              {titleMl}
            </p>
            <div
              className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border text-[10px] uppercase tracking-widest mt-2"
              style={{ borderColor: palette.accent, color: palette.primary, backgroundColor: palette.surface }}
            >
              <span>{dateDisplay}</span>
              <span>·</span>
              <span>{city}</span>
            </div>
          </div>
        </div>
      )}

      {heroLayout === 'typographic-poster' && (
        <div
          className={`${isThumb ? 'p-5' : 'p-8 sm:p-12'} border-b`}
          style={{ borderColor: palette.border }}
        >
          <div className="flex justify-between items-center text-[10px] uppercase tracking-[0.22em] pb-4 border-b" style={{ borderColor: palette.border, color: palette.mutedText }}>
            <span>{titleEn}</span>
            <span className="font-mono">{sampleData.dateDisplay}</span>
          </div>
          <div className="py-5 space-y-1">
            <h3
              className={isThumb ? 'text-3xl font-bold tracking-tight leading-none' : 'text-4xl sm:text-6xl font-bold tracking-tight leading-none'}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groom}
            </h3>
            <div className="flex items-center space-x-3 py-1">
              <span className="h-[1px] flex-1" style={{ backgroundColor: palette.border }} />
              <span className="italic text-sm" style={{ fontFamily: headingFont, color: palette.accent }}>
                and
              </span>
              <span className="h-[1px] flex-1" style={{ backgroundColor: palette.border }} />
            </div>
            <h3
              className={isThumb ? 'text-3xl font-bold tracking-tight leading-none text-right' : 'text-4xl sm:text-6xl font-bold tracking-tight leading-none text-right'}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {bride}
            </h3>
          </div>
          <div className="flex justify-between items-center text-[10px] uppercase tracking-widest pt-2" style={{ color: palette.mutedText }}>
            <span>{venueName}</span>
            <span>{city}</span>
          </div>
        </div>
      )}

      {heroLayout === 'ceremonial-scroll' && (
        <div className={isThumb ? 'p-4' : 'p-6 sm:p-10'}>
          <div
            className="border-2 p-4 sm:p-7 text-center space-y-2.5"
            style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
          >
            <OrnamentIcon style={ornament} color={palette.primary} accent={palette.accent} />
            <p className="font-malayalam text-xs font-semibold" style={{ color: palette.primary }}>
              {titleMl}
            </p>
            <h3
              className={isThumb ? 'text-2xl font-bold' : 'text-3xl sm:text-4xl font-bold'}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groom} &amp; {bride}
            </h3>
            <p className="text-[11px] italic max-w-md mx-auto" style={{ color: palette.mutedText }}>
              {story}
            </p>
            <div
              className="mt-2 py-2 px-3 border-t border-b text-[10px] font-semibold uppercase tracking-wider"
              style={{ borderColor: palette.border, color: palette.primary }}
            >
              {dateDisplay} · {sampleData.timeDisplay}
            </div>
          </div>
        </div>
      )}

      {/* --- FULL PREVIEW EXTRA SECTIONS (EVENTS & VENUE) --- */}
      {!isThumb && (
        <div className="px-6 sm:px-10 pb-8 space-y-6">
          {/* Events Section using template's distinct eventLayout */}
          <div className="space-y-3 pt-4 border-t" style={{ borderColor: palette.border }}>
            <div className="flex items-center justify-between">
              <h4
                className="text-lg font-semibold"
                style={{ fontFamily: headingFont, color: palette.primary }}
              >
                Ceremonial Schedule
              </h4>
              <span className="text-[10px] uppercase tracking-widest" style={{ color: palette.mutedText }}>
                {displayEvents.length} Events
              </span>
            </div>

            {eventLayout === 'grid-cards' || eventLayout === 'staggered-cards' ? (
              <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-3`}>
                {displayEvents.map((ev, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-sm border space-y-1"
                    style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                  >
                    <p className="font-semibold text-sm" style={{ fontFamily: headingFont, color: palette.primary }}>
                      {ev.title}
                    </p>
                    <div className="flex items-center space-x-1.5 text-[11px]" style={{ color: palette.mutedText }}>
                      <Clock className="w-3 h-3" style={{ color: palette.accent }} />
                      <span>{ev.time}</span>
                    </div>
                    <div className="flex items-center space-x-1.5 text-[11px]" style={{ color: palette.mutedText }}>
                      <MapPin className="w-3 h-3" style={{ color: palette.accent }} />
                      <span>{ev.venue}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : eventLayout === 'timeline-rail' ? (
              <div className="space-y-3 pl-4 border-l-2" style={{ borderColor: palette.accent }}>
                {displayEvents.map((ev, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-sm border relative"
                    style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full absolute -left-[22px] top-4"
                      style={{ backgroundColor: palette.accent }}
                    />
                    <div className="flex flex-wrap justify-between items-center gap-1">
                      <span className="font-semibold text-sm" style={{ fontFamily: headingFont, color: palette.primary }}>
                        {ev.title}
                      </span>
                      <span className="text-[10px] font-mono" style={{ color: palette.accent }}>
                        {ev.time}
                      </span>
                    </div>
                    <p className="text-[11px] mt-0.5" style={{ color: palette.mutedText }}>
                      {ev.venue} {ev.dressCode ? `· Attire: ${ev.dressCode}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="divide-y border-t border-b" style={{ borderColor: palette.border }}>
                {displayEvents.map((ev, i) => (
                  <div key={i} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                    <div>
                      <span className="font-semibold" style={{ fontFamily: headingFont, color: palette.primary }}>
                        {ev.title}
                      </span>
                      <span className="block text-[11px]" style={{ color: palette.mutedText }}>
                        {ev.venue}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono" style={{ color: palette.accent }}>
                      {ev.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Venue Strip */}
          <div
            className="p-3.5 rounded-sm border flex items-center justify-between gap-3 text-xs"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="flex items-center space-x-2.5">
              <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: palette.accent }} />
              <div>
                <p className="font-semibold" style={{ color: palette.primary }}>
                  {venueName}
                </p>
                <p className="text-[11px]" style={{ color: palette.mutedText }}>
                  {city} · Google Maps Directions &amp; RSVP Included
                </p>
              </div>
            </div>
            <span
              className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold rounded-sm flex-shrink-0"
              style={{ backgroundColor: palette.primary, color: palette.background }}
            >
              Directions
            </span>
          </div>
        </div>
      )}

      {/* Compact Footer Strip for Thumbnails */}
      {isThumb && (
        <div
          className="px-4 py-2 border-t flex items-center justify-between text-[10px]"
          style={{ borderColor: palette.border, color: palette.mutedText, backgroundColor: palette.surface }}
        >
          <span className="truncate">{venueName}</span>
          <span className="font-mono flex-shrink-0">{sampleData.events.length} Events</span>
        </div>
      )}
    </div>
  );
};
