import React from 'react';
import { Calendar, ChevronDown, Sparkles } from 'lucide-react';
import { InvitationTemplateConfig } from '../../data/templates';

interface InvitationHeroViewProps {
  template: InvitationTemplateConfig;
  accentColor?: string;
  fontPairing?: string;
  lang: 'en' | 'ml';
  groomName: string;
  brideName: string;
  pageTitle?: string;
  formattedDate: string;
  daysLeft: number | null;
  venueCity?: string;
  storySnippet?: string;
  compact?: boolean;
}

export const InvitationHeroView: React.FC<InvitationHeroViewProps> = ({
  template,
  accentColor,
  fontPairing,
  lang,
  groomName,
  brideName,
  pageTitle,
  formattedDate,
  daysLeft,
  venueCity,
  storySnippet,
  compact = false,
}) => {
  const palette = accentColor ? { ...template.palette, accent: accentColor } : template.palette;
  const activeFont = fontPairing || template.fontPairing;
  const headingFont =
    activeFont === 'playfair-jakarta'
      ? '"Playfair Display", Georgia, serif'
      : '"Cormorant Garamond", Georgia, serif';

  const countdownText =
    daysLeft !== null
      ? daysLeft > 0
        ? lang === 'ml'
          ? `മംഗല്യ ദിനത്തിലേക്ക് ഇനി ${daysLeft} നാളുകൾ`
          : `${daysLeft} days until the sacred celebration`
        : daysLeft === 0
        ? lang === 'ml'
          ? 'ഇന്നാണ് മംഗല്യ ദിനം!'
          : 'Today is the sacred union!'
        : lang === 'ml'
        ? 'മംഗല്യം സമാപിച്ചു'
        : 'The celebration has taken place'
      : null;

  const invocationText =
    lang === 'ml'
      ? 'ഹരിഃ ശ്രീ ഗണപതയേ നമഃ · ശുഭവിവാഹം'
      : 'Sacred Union · Auspicious Celebration';

  const leadText =
    lang === 'ml'
      ? 'കുടുംബാംഗങ്ങളുടെ അനുഗ്രഹാശിസ്സുകളോടെ സാദരം ക്ഷണിക്കുന്നു'
      : 'With the blessings of parents and elders, we invite you to celebrate';

  const sectionMinHeight = compact ? 'py-10 px-4' : 'min-h-[82vh] py-16 px-4 sm:px-6';

  // 1. MUGHAL / KASAVU ARCH LAYOUT
  if (template.heroLayout === 'mughal-arch') {
    return (
      <section
        className={`relative flex flex-col items-center justify-center text-center overflow-hidden ${sectionMinHeight}`}
        style={{ backgroundColor: palette.background, color: palette.text }}
      >
        <div
          className="relative z-10 w-full max-w-xl mx-auto border-2 p-6 sm:p-12 shadow-sm space-y-5"
          style={{
            borderColor: palette.accent,
            backgroundColor: palette.surface,
            borderTopLeftRadius: '999px',
            borderTopRightRadius: '999px',
          }}
        >
          <div className="pt-6 space-y-3">
            <svg viewBox="0 0 120 32" className="w-24 h-7 mx-auto" fill="none">
              <path d="M10 28 Q60 2 110 28" stroke={palette.accent} strokeWidth="1.5" />
              <circle cx="60" cy="12" r="3.5" fill={palette.accent} />
            </svg>
            <p
              className="text-[11px] uppercase tracking-[0.2em] font-semibold"
              style={{ color: palette.accent }}
            >
              {invocationText}
            </p>
            <p className="text-xs uppercase tracking-wider" style={{ color: palette.mutedText }}>
              {leadText}
            </p>
            <h1
              className={`${compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-6xl'} font-bold leading-tight`}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groomName}
              <span className="block italic font-normal text-2xl my-1" style={{ color: palette.accent }}>
                {lang === 'ml' ? 'കൂടാതെ' : '&'}
              </span>
              {brideName}
            </h1>
            {pageTitle && pageTitle !== `${groomName} & ${brideName}` && (
              <p className="italic text-sm sm:text-base" style={{ fontFamily: headingFont, color: palette.mutedText }}>
                "{pageTitle}"
              </p>
            )}
            <div
              className="inline-block px-5 py-3 border mt-2 rounded-sm"
              style={{ borderColor: palette.accent, backgroundColor: palette.background }}
            >
              <div className="flex items-center justify-center space-x-2" style={{ color: palette.primary }}>
                <Calendar className="w-4 h-4" />
                <span className="font-bold text-base sm:text-lg" style={{ fontFamily: headingFont }}>
                  {formattedDate}
                </span>
              </div>
              {countdownText && (
                <p className="text-[10px] font-mono uppercase tracking-widest mt-1" style={{ color: palette.mutedText }}>
                  {countdownText}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 2. SPLIT EDITORIAL (MALABAR BOTANICAL)
  if (template.heroLayout === 'split-editorial') {
    return (
      <section
        className={`relative border-b overflow-hidden ${compact ? 'p-4' : 'py-10 px-4 sm:px-8'}`}
        style={{ backgroundColor: palette.background, borderColor: palette.border }}
      >
        <div
          className={`max-w-5xl mx-auto grid ${
            compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
          } border rounded-sm overflow-hidden shadow-sm`}
          style={{ borderColor: palette.border, backgroundColor: palette.surface }}
        >
          <div
            className={`${compact ? 'p-6' : 'md:col-span-5 p-8 sm:p-10'} flex flex-col items-center justify-center text-center space-y-3`}
            style={{ backgroundColor: palette.primary, color: palette.background }}
          >
            <div
              className="w-24 h-28 rounded-t-full border flex flex-col items-center justify-center"
              style={{ borderColor: palette.accent }}
            >
              <span className="text-2xl font-bold" style={{ fontFamily: headingFont }}>
                {groomName.charAt(0)}&amp;{brideName.charAt(0)}
              </span>
              <span className="text-[9px] uppercase tracking-widest opacity-80">Sacred Union</span>
            </div>
            {venueCity && (
              <p className="text-[11px] uppercase tracking-[0.2em] opacity-85">{venueCity}</p>
            )}
          </div>

          <div
            className={`${compact ? 'p-6' : 'md:col-span-7 p-8 sm:p-12'} flex flex-col justify-center space-y-4 text-center md:text-left`}
          >
            <span className="text-[11px] uppercase tracking-[0.2em] font-semibold" style={{ color: palette.accent }}>
              {invocationText}
            </span>
            <h1
              className={`${compact ? 'text-3xl' : 'text-4xl sm:text-5xl'} font-semibold leading-tight`}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groomName} <span className="italic font-normal">&amp;</span> {brideName}
            </h1>
            {storySnippet && (
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: palette.mutedText }}>
                {storySnippet}
              </p>
            )}
            <div className="pt-2 border-t flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs" style={{ borderColor: palette.border, color: palette.primary }}>
              <span className="inline-flex items-center space-x-1.5 font-semibold">
                <Calendar className="w-4 h-4" style={{ color: palette.accent }} />
                <span>{formattedDate}</span>
              </span>
              {countdownText && (
                <span className="text-[11px] font-mono" style={{ color: palette.mutedText }}>
                  · {countdownText}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 3. CINEMATIC DARK (VELVET EVENING GALA)
  if (template.heroLayout === 'cinematic-dark') {
    return (
      <section
        className={`relative flex flex-col items-center justify-center text-center overflow-hidden ${sectionMinHeight}`}
        style={{
          background: `radial-gradient(circle at top, #31352E 0%, ${palette.background} 75%)`,
          color: palette.text,
        }}
      >
        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-4 py-1 rounded-full border text-xs uppercase tracking-widest" style={{ borderColor: palette.accent, color: palette.accent, backgroundColor: palette.surface }}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>{invocationText}</span>
          </div>
          <p className="text-xs sm:text-sm uppercase tracking-widest" style={{ color: palette.mutedText }}>
            {leadText}
          </p>
          <h1
            className={`${compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-6xl md:text-7xl'} font-bold tracking-wide leading-tight`}
            style={{ fontFamily: headingFont, color: palette.primary }}
          >
            {groomName}
            <span className="block italic font-normal text-2xl sm:text-3xl my-2" style={{ color: palette.accent }}>
              {lang === 'ml' ? 'കൂടാതെ' : '&'}
            </span>
            {brideName}
          </h1>
          <div
            className="inline-block px-6 py-4 rounded-sm border"
            style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
          >
            <div className="flex items-center justify-center space-x-2" style={{ color: palette.primary }}>
              <Calendar className="w-4 h-4" style={{ color: palette.accent }} />
              <span className="font-bold text-base sm:text-lg" style={{ fontFamily: headingFont }}>
                {formattedDate}
              </span>
            </div>
            {countdownText && (
              <p className="text-[11px] font-mono uppercase tracking-widest mt-1" style={{ color: palette.mutedText }}>
                {countdownText}
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 4. TYPOGRAPHIC POSTER (MODERN MINIMAL)
  if (template.heroLayout === 'typographic-poster') {
    return (
      <section
        className={`relative border-b ${compact ? 'p-5' : 'py-16 px-4 sm:px-8'}`}
        style={{ backgroundColor: palette.background, color: palette.text, borderColor: palette.border }}
      >
        <div className="max-w-4xl mx-auto space-y-6">
          <div
            className="flex flex-wrap justify-between items-center text-[11px] uppercase tracking-[0.22em] pb-4 border-b gap-2"
            style={{ borderColor: palette.border, color: palette.mutedText }}
          >
            <span>{invocationText}</span>
            <span className="font-mono">{formattedDate}</span>
          </div>
          <div className="py-4 space-y-2">
            <h1
              className={`${compact ? 'text-4xl' : 'text-5xl sm:text-7xl'} font-bold tracking-tight leading-none`}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {groomName}
            </h1>
            <div className="flex items-center space-x-4 py-1">
              <span className="h-[1px] flex-1" style={{ backgroundColor: palette.border }} />
              <span className="italic text-lg" style={{ fontFamily: headingFont, color: palette.accent }}>
                {lang === 'ml' ? 'കൂടാതെ' : 'and'}
              </span>
              <span className="h-[1px] flex-1" style={{ backgroundColor: palette.border }} />
            </div>
            <h1
              className={`${compact ? 'text-4xl' : 'text-5xl sm:text-7xl'} font-bold tracking-tight leading-none text-right`}
              style={{ fontFamily: headingFont, color: palette.primary }}
            >
              {brideName}
            </h1>
          </div>
          <div
            className="flex flex-wrap justify-between items-center text-xs pt-4 border-t gap-2"
            style={{ borderColor: palette.border, color: palette.mutedText }}
          >
            <span>{pageTitle}</span>
            {countdownText && <span className="font-mono text-[11px]">{countdownText}</span>}
          </div>
        </div>
      </section>
    );
  }

  // 5. CEREMONIAL SCROLL (SACRED MANDAPAM)
  if (template.heroLayout === 'ceremonial-scroll') {
    return (
      <section
        className={`relative flex flex-col items-center justify-center text-center ${sectionMinHeight}`}
        style={{ backgroundColor: palette.background, color: palette.text }}
      >
        <div
          className="max-w-3xl w-full mx-auto border-2 p-6 sm:p-12 shadow-sm space-y-5"
          style={{ borderColor: palette.accent, backgroundColor: palette.surface }}
        >
          <svg viewBox="0 0 80 32" className="w-16 h-7 mx-auto" fill="none">
            <path d="M40 3 C43 8, 43 12, 40 15 C37 12, 37 8, 40 3 Z" fill={palette.accent} />
            <path d="M26 19 L54 19 L48 25 L32 25 Z" stroke={palette.primary} strokeWidth="1.4" />
          </svg>
          <p className="text-xs uppercase tracking-[0.22em] font-semibold" style={{ color: palette.primary }}>
            {invocationText}
          </p>
          <p className="text-xs" style={{ color: palette.mutedText }}>
            {leadText}
          </p>
          <h1
            className={`${compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-6xl'} font-bold leading-tight`}
            style={{ fontFamily: headingFont, color: palette.primary }}
          >
            {groomName} &amp; {brideName}
          </h1>
          {pageTitle && pageTitle !== `${groomName} & ${brideName}` && (
            <p className="italic text-base" style={{ fontFamily: headingFont, color: palette.mutedText }}>
              "{pageTitle}"
            </p>
          )}
          <div
            className="py-3 px-4 border-t border-b text-xs sm:text-sm font-semibold uppercase tracking-wider"
            style={{ borderColor: palette.border, color: palette.primary }}
          >
            {formattedDate}
            {countdownText && (
              <span className="block text-[10px] font-mono mt-1" style={{ color: palette.mutedText }}>
                {countdownText}
              </span>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 6. DEFAULT: SWISS FOREST EDITORIAL (FRAMED)
  return (
    <section
      className={`relative flex flex-col items-center justify-center text-center overflow-hidden ${sectionMinHeight}`}
      style={{ backgroundColor: palette.background, color: palette.text }}
    >
      <div className="relative z-10 max-w-3xl mx-auto space-y-6 animate-fadeIn">
        <div
          className="inline-flex items-center space-x-2 px-4 py-1 rounded-full border text-xs uppercase tracking-widest font-medium"
          style={{ backgroundColor: palette.surface, borderColor: palette.border, color: palette.primary }}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: palette.accent }} />
          <span>{invocationText}</span>
        </div>

        <p className="text-xs sm:text-sm uppercase tracking-editorial" style={{ color: palette.mutedText }}>
          {leadText}
        </p>

        <div className="space-y-3">
          <h1
            className={`${compact ? 'text-4xl' : 'text-4xl sm:text-6xl md:text-7xl'} tracking-tight leading-[1.08] font-normal`}
            style={{ fontFamily: headingFont, color: palette.primary }}
          >
            {groomName}
            <span
              className="block italic font-light text-2xl sm:text-4xl my-2"
              style={{ color: palette.text }}
            >
              {lang === 'ml' ? 'കൂടാതെ' : '&'}
            </span>
            {brideName}
          </h1>

          {pageTitle && pageTitle !== `${groomName} & ${brideName}` && (
            <p className="text-lg sm:text-xl italic pt-1" style={{ fontFamily: headingFont, color: palette.mutedText }}>
              "{pageTitle}"
            </p>
          )}
        </div>

        <div className="pt-2">
          <div
            className="inline-block p-4 sm:p-6 border rounded-sm shadow-sm"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="flex items-center justify-center space-x-2 mb-1" style={{ color: palette.primary }}>
              <Calendar className="w-4 h-4" />
              <span className="text-lg sm:text-xl font-bold tracking-wide" style={{ fontFamily: headingFont }}>
                {formattedDate}
              </span>
            </div>

            {countdownText && (
              <p className="text-[11px] font-mono uppercase tracking-widest mt-1" style={{ color: palette.mutedText }}>
                {countdownText}
              </p>
            )}
          </div>
        </div>

        {!compact && (
          <div className="pt-6 flex flex-col items-center space-y-2 opacity-80">
            <span className="text-[10px] uppercase tracking-widest font-mono" style={{ color: palette.mutedText }}>
              {lang === 'ml' ? 'വിശേഷങ്ങൾ അറിയാൻ താഴേക്ക് സ്ക്രോൾ ചെയ്യുക' : 'Scroll to explore celebration'}
            </span>
            <ChevronDown className="w-4 h-4 animate-bounce" style={{ color: palette.primary }} />
          </div>
        )}
      </div>
    </section>
  );
};
