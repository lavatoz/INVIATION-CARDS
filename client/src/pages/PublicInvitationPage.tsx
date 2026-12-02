import React, { useEffect, useState, useRef } from 'react';
import { api, resolveMediaUrl } from '../services/api';
import { PublicWeddingInvitation, PublicMediaItem, InvitationSectionKey } from '../types';
import { UpiCheckoutModal } from '../components/GiftManagement/UpiCheckoutModal';
import { getTemplateById } from '../data/templates';
import { isSectionVisible, normalizeSectionOrder } from '../data/sectionConfig';
import { InvitationHeroView } from '../components/Invitation/InvitationHeroView';
import {
  Clock,
  MapPin,
  ExternalLink,
  Heart,
  Users,
  X,
  AlertCircle,
  ArrowRight,
  Gift,
  IndianRupee,
  Award,
  Phone,
  Mail,
  CheckCircle2,
  Tag,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface PublicInvitationPageProps {
  slug: string;
  onNavigateHome?: () => void;
}

type Lang = 'en' | 'ml';

export const PublicInvitationPage: React.FC<PublicInvitationPageProps> = ({
  slug,
  onNavigateHome,
}) => {
  const [invitation, setInvitation] = useState<PublicWeddingInvitation | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>('en');
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Lightbox Modal State
  const [activePhoto, setActivePhoto] = useState<PublicMediaItem | null>(null);

  // Live UPI Checkout Modal State
  const [activeCheckoutSession, setActiveCheckoutSession] = useState<{
    contributionId: string;
    orderId: string;
    transactionReference?: string;
    gateway?: string;
    amount: number;
    contributorName: string;
    upiUri?: string | null;
    checkoutUrl?: string | null;
    payeeVpa?: string | null;
    payeeName?: string | null;
  } | null>(null);

  const [verifiedContribution, setVerifiedContribution] = useState<{
    amount: number;
    orderId: string;
    transactionReference?: string;
    utr?: string | null;
    contributorName: string;
  } | null>(null);

  // Gift Contribution Form State
  const [selectedGiftAmount, setSelectedGiftAmount] = useState<number | 'custom'>(500);
  const [customGiftAmount, setCustomGiftAmount] = useState<string>('');
  const [contributorName, setContributorName] = useState<string>('');
  const [contributorPhone, setContributorPhone] = useState<string>('');
  const [contributorEmail, setContributorEmail] = useState<string>('');
  const [giftWishes, setGiftWishes] = useState<string>('');
  const [isSubmittingGift, setIsSubmittingGift] = useState<boolean>(false);
  const [giftFeedback, setGiftFeedback] = useState<{
    success: boolean;
    gatewayConfigured?: boolean;
    message: string;
  } | null>(null);

  // Private Guest Registration Form State
  const [guestRegName, setGuestRegName] = useState<string>('');
  const [guestRegAddress, setGuestRegAddress] = useState<string>('');
  const [guestRegMobile, setGuestRegMobile] = useState<string>('');
  const [guestRegSide, setGuestRegSide] = useState<'BRIDE' | 'GROOM' | 'COMMON' | ''>('');
  const [guestRegNote, setGuestRegNote] = useState<string>('');
  const [isSubmittingGuestReg, setIsSubmittingGuestReg] = useState<boolean>(false);
  const [guestRegFeedback, setGuestRegFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [isGuestRegSubmitted, setIsGuestRegSubmitted] = useState<boolean>(false);

  const handleGuestRegSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestRegName.trim()) {
      setGuestRegFeedback({
        success: false,
        message: lang === 'ml' ? 'ദയവായി താങ്കളുടെ പേര് രേഖപ്പെടുത്തുക.' : 'Please enter your name.',
      });
      return;
    }

    if (!guestRegSide) {
      setGuestRegFeedback({
        success: false,
        message:
          lang === 'ml'
            ? 'വധുവിന്റെ ഭാഗം, വരന്റെ ഭാഗം, അല്ലെങ്കിൽ പൊതു സുഹൃത്ത് എന്ന് തിരഞ്ഞെടുക്കുക.'
            : "Please specify whether you are joining from Bride's side, Groom's side, or as a Common Friend.",
      });
      return;
    }

    if (guestRegNote.length > 1000) {
      setGuestRegFeedback({
        success: false,
        message: lang === 'ml' ? 'സന്ദേശം 1,000 അക്ഷരങ്ങളിൽ കവിയരുത്.' : 'Note cannot exceed 1,000 characters.',
      });
      return;
    }

    setIsSubmittingGuestReg(true);
    setGuestRegFeedback(null);
    try {
      const res = await api.registerGuestPublic(slug, {
        fullName: guestRegName.trim(),
        address: guestRegAddress.trim() || null,
        mobileNumber: guestRegMobile.trim() || null,
        side: guestRegSide as 'BRIDE' | 'GROOM' | 'COMMON',
        note: guestRegNote.trim() || null,
      });

      if (res.success) {
        setIsGuestRegSubmitted(true);
        setGuestRegFeedback({
          success: true,
          message:
            lang === 'ml'
              ? 'താങ്കളുടെ വിവരങ്ങൾ വിജയകരമായി രേഖപ്പെടുത്തി! സാന്നിധ്യത്തിനും ആശംസകൾക്കും നന്ദി.'
              : 'Thank you! Your response and warm wishes have been safely conveyed to the couple.',
        });
      } else {
        setGuestRegFeedback({
          success: false,
          message: res.message || 'Failed to submit response.',
        });
      }
    } catch (err: any) {
      setGuestRegFeedback({
        success: false,
        message: err.message || 'An error occurred while submitting your response.',
      });
    } finally {
      setIsSubmittingGuestReg(false);
    }
  };

  const handleGiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contributorName.trim()) {
      setGiftFeedback({
        success: false,
        message: lang === 'ml' ? 'ദയവായി താങ്കളുടെ പേര് രേഖപ്പെടുത്തുക.' : 'Please enter your name.',
      });
      return;
    }

    const finalAmount =
      selectedGiftAmount === 'custom'
        ? parseFloat(customGiftAmount)
        : selectedGiftAmount;

    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      setGiftFeedback({
        success: false,
        message:
          lang === 'ml'
            ? 'സാധുവായ ഒരു തുക തിരഞ്ഞെടുക്കുക.'
            : 'Please select or enter a valid contribution amount.',
      });
      return;
    }

    setIsSubmittingGift(true);
    setGiftFeedback(null);
    try {
      const res = await api.initiateGiftContribution(slug, {
        contributorName: contributorName.trim(),
        contributorPhone: contributorPhone.trim() || null,
        contributorEmail: contributorEmail.trim() || null,
        amount: finalAmount,
        wishes: giftWishes.trim() || null,
      });

      if (!res.gatewayConfigured) {
        setGiftFeedback({
          success: true,
          gatewayConfigured: false,
          message:
            lang === 'ml'
              ? 'ഓൺലൈൻ സമ്മാന പേയ്‌മെന്റുകൾ നിലവിൽ ക്രമീകരിച്ചുവരികയാണ്. താങ്കളുടെ അനുഗ്രഹങ്ങൾക്ക് ഹൃദയം നിറഞ്ഞ നന്ദി. വിവാഹ വേദിയിൽ നേരിട്ടെത്തി ആശംസകൾ അറിയിക്കാവുന്നതാണ്.'
              : 'Online gift payments are currently being configured by the hosts. We warmly appreciate your blessings, and you may convey them in person at the wedding.',
        });
      } else if (res.data) {
        setVerifiedContribution(null);
        // Open live interactive UPI checkout modal
        setActiveCheckoutSession({
          contributionId: res.data.contributionId,
          orderId: res.data.orderId,
          transactionReference: res.data.transactionReference,
          gateway: res.data.gateway,
          amount: res.data.amount,
          contributorName: contributorName.trim(),
          upiUri: res.data.upiUri,
          checkoutUrl: res.data.checkoutUrl,
          payeeVpa: res.data.payeeVpa,
          payeeName: res.data.payeeName,
        });

        // Reset form inputs after opening checkout
        setGiftWishes('');
      }
    } catch (err: any) {
      setGiftFeedback({
        success: false,
        message:
          err.message ||
          (lang === 'ml'
            ? 'പ്രക്രിയ പൂർത്തിയാക്കാൻ സാധിച്ചില്ല. ദയവായി വീണ്ടും ശ്രമിക്കുക.'
            : 'Could not process contribution. Please try again.'),
      });
    } finally {
      setIsSubmittingGift(false);
    }
  };

  useEffect(() => {
    const fetchPublicInvitation = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await api.getPublicInvitation(slug);
        if (res.success && res.data?.invitation) {
          setInvitation(res.data.invitation);
        } else {
          setError(
            'This wedding invitation is not currently published or is unavailable.'
          );
        }
      } catch (err: any) {
        setError(
          err.message ||
            'This wedding invitation is currently in draft mode or does not exist.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) {
      fetchPublicInvitation();
    }
  }, [slug]);

  // Fallback text resolver
  const t = (en?: string | null, ml?: string | null, fallback: string = ''): string => {
    if (lang === 'ml') {
      return ml?.trim() || en?.trim() || fallback;
    }
    return en?.trim() || ml?.trim() || fallback;
  };

  // Date countdown calculator
  const getDaysUntilWedding = (dateStr?: string | null): number | null => {
    if (!dateStr) return null;
    const diffTime = new Date(dateStr).getTime() - new Date().getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Format date nicely
  const formatWeddingDate = (dateStr?: string | null): string => {
    if (!dateStr) return lang === 'ml' ? 'തീയതി ഉടൻ അറിയിക്കും' : 'Date to be announced';
    const d = new Date(dateStr);
    if (lang === 'ml') {
      const monthsMl = [
        'ജനുവരി',
        'ഫെബ്രുവരി',
        'മാർച്ച്',
        'ഏപ്രിൽ',
        'മേയ്',
        'ജൂൺ',
        'ജൂലൈ',
        'ഓഗസ്റ്റ്',
        'സെപ്റ്റംബർ',
        'ഒക്ടോബർ',
        'നവംബർ',
        'ഡിസംബർ',
      ];
      return `${d.getDate()} ${monthsMl[d.getMonth()]} ${d.getFullYear()}`;
    }
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // LOADING STATE
  if (isLoading) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full border border-sand-border bg-ivory-surface flex items-center justify-center shadow-sm mb-6 animate-pulse">
          <span className="font-serif text-2xl text-forest font-bold">വി</span>
        </div>
        <h2 className="font-serif text-2xl text-forest tracking-wide mb-2">
          {lang === 'ml' ? 'ക്ഷണക്കത്ത് ഒരുങ്ങുന്നു...' : 'Opening Sacred Invitation...'}
        </h2>
        <p className="text-xs text-charcoal-muted tracking-widest uppercase">
          Swiss Editorial · Kerala Heritage
        </p>
      </div>
    );
  }

  // ERROR / DRAFT / NOT FOUND STATE
  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-ivory-surface p-8 sm:p-10 rounded-sm border border-sand-border shadow-sm space-y-6">
          <div className="w-12 h-12 mx-auto rounded-full bg-sand/30 border border-sand-border flex items-center justify-center text-forest">
            <AlertCircle className="w-6 h-6 text-forest" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-forest">
              {lang === 'ml' ? 'ക്ഷണക്കത്ത് ലഭ്യമല്ല' : 'Invitation Unavailable'}
            </h2>
            <p className="text-xs text-charcoal-muted leading-relaxed">
              {lang === 'ml'
                ? 'ഈ വിവാഹ ക്ഷണക്കത്ത് നിലവിൽ ലഭ്യമല്ല അല്ലെങ്കിൽ ഡ്രാഫ്റ്റ് മോഡിലാണ്.'
                : error || 'This wedding invitation is either unpublished or does not exist.'}
            </p>
          </div>

          <div className="pt-2 border-t border-sand-border/60">
            {onNavigateHome && (
              <button
                onClick={onNavigateHome}
                className="px-6 py-2.5 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all inline-flex items-center space-x-2"
              >
                <span>{lang === 'ml' ? 'ഹോം പേജിലേക്ക്' : 'Return Home'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const couple = invitation.coupleDetails;
  const groomName = t(couple?.partner1NameEn, couple?.partner1NameMl, 'Groom');
  const brideName = t(couple?.partner2NameEn, couple?.partner2NameMl, 'Bride');
  const pageTitle = t(invitation.titleEn, invitation.titleMl, `${groomName} & ${brideName}`);
  const daysLeft = getDaysUntilWedding(invitation.weddingDate);

  // Design Settings & Template Resolution (Backward-compatible defaults)
  const designSettings = invitation.designSettings || {};
  const activeTemplate = getTemplateById(designSettings.theme);
  const activePalette = designSettings.accentColor
    ? { ...activeTemplate.palette, accent: designSettings.accentColor }
    : activeTemplate.palette;
  const activeFontPairing = designSettings.fontPairing || activeTemplate.fontPairing;
  const headingFont =
    activeFontPairing === 'playfair-jakarta'
      ? '"Playfair Display", Georgia, serif'
      : '"Cormorant Garamond", Georgia, serif';
  const bodyFont =
    activeFontPairing === 'playfair-jakarta'
      ? '"Plus Jakarta Sans", sans-serif'
      : '"Lato", sans-serif';
  const sectionVisibility = designSettings.sectionVisibility;
  const orderedSections = normalizeSectionOrder(designSettings.sectionOrder);
  const hasMusic = Boolean(designSettings.enableMusic && designSettings.musicUrl);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isMusicPlaying) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsMusicPlaying(true)).catch(() => setIsMusicPlaying(false));
    }
  };

  const groomFamily = (invitation.familyMembers || []).filter(
    (m) => m.side === 'GROOM'
  );
  const brideFamily = (invitation.familyMembers || []).filter(
    (m) => m.side === 'BRIDE'
  );
  const commonFamily = (invitation.familyMembers || []).filter(
    (m) => m.side === 'BOTH'
  );

  const renderSectionDivider = (key: string) => (
    <div key={`div-${key}`} className="max-w-4xl mx-auto px-4 sm:px-6">
      <div className="flex items-center justify-center space-x-4 py-6">
        <div className="h-[1px] flex-1" style={{ backgroundColor: activePalette.border }}></div>
        <span className="text-xs tracking-widest uppercase font-serif" style={{ color: activePalette.accent }}>
          ✦ · ✦ · ✦
        </span>
        <div className="h-[1px] flex-1" style={{ backgroundColor: activePalette.border }}></div>
      </div>
    </div>
  );

  return (
    <div
      className={`min-h-screen selection:bg-sand selection:text-forest ${
        lang === 'ml' ? 'font-malayalam' : 'font-sans'
      }`}
      style={{
        backgroundColor: activePalette.background,
        color: activePalette.text,
        fontFamily: lang === 'ml' ? undefined : bodyFont,
      }}
    >
      {hasMusic && (
        <audio ref={audioRef} src={designSettings.musicUrl} loop preload="none" />
      )}

      {/* FLOATING HEADER CONTROLS (Language Switcher & Music) */}
      <header
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{
          backgroundColor: activePalette.isDark ? 'rgba(30,33,29,0.92)' : 'rgba(248,245,237,0.92)',
          borderColor: activePalette.border,
        }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span
              className="w-7 h-7 rounded-full font-serif text-sm flex items-center justify-center border"
              style={{
                backgroundColor: activePalette.primary,
                color: activePalette.background,
                borderColor: activePalette.accent,
              }}
            >
              വി
            </span>
            <span
              className="font-serif text-base tracking-tight font-semibold hidden sm:inline"
              style={{ fontFamily: headingFont, color: activePalette.primary }}
            >
              {groomName} & {brideName}
            </span>
          </div>

          <div className="flex items-center space-x-2.5">
            {hasMusic && (
              <button
                type="button"
                onClick={toggleMusic}
                className="p-2 rounded-full border transition-colors"
                style={{
                  borderColor: activePalette.border,
                  backgroundColor: activePalette.surface,
                  color: activePalette.primary,
                }}
                title={isMusicPlaying ? 'Pause Music' : 'Play Wedding Music'}
              >
                {isMusicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            )}

            {/* Bilingual Language Switcher Toggle */}
            <div className="flex items-center space-x-1.5 p-1 bg-sand/40 border border-sand-border rounded-full shadow-inner">
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full text-[11px] font-sans uppercase tracking-wider font-semibold transition-all ${
                  lang === 'en'
                    ? 'bg-forest text-ivory shadow-sm'
                    : 'text-charcoal hover:text-forest'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLang('ml')}
                className={`px-3 py-1 rounded-full text-[12px] font-malayalam tracking-normal font-semibold transition-all ${
                  lang === 'ml'
                    ? 'bg-forest text-ivory shadow-sm'
                    : 'text-charcoal hover:text-forest'
                }`}
              >
                മലയാളം
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* SECTION A: OPENING WEDDING CARD (HERO — TEMPLATE-SPECIFIC LAYOUT) */}
      <InvitationHeroView
        template={activeTemplate}
        accentColor={activePalette.accent}
        fontPairing={activeFontPairing}
        lang={lang}
        groomName={groomName}
        brideName={brideName}
        pageTitle={pageTitle}
        formattedDate={formatWeddingDate(invitation.weddingDate)}
        daysLeft={daysLeft}
        venueCity={
          invitation.venues?.[0]?.district
            ? `${invitation.venues[0].district}, ${invitation.venues[0].state || 'Kerala'}`
            : undefined
        }
        storySnippet={t(couple?.storyEn, couple?.storyMl)}
      />

      {/* ORDERED & VISIBILITY-CONTROLLED INVITATION SECTIONS */}
      {(() => {
        const groomCard = (
          <div className="p-8 bg-ivory-surface border border-sand-border rounded-sm space-y-4 text-center sm:text-left flex flex-col justify-between shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-forest font-bold px-2.5 py-1 bg-sand/30 border border-sand-border rounded inline-block">
                {lang === 'ml' ? 'വരൻ' : 'The Groom'}
              </span>
              <h3 className="text-2xl font-serif text-forest font-bold">
                {groomName}
              </h3>

              {t(couple?.partner1TitleEn, couple?.partner1TitleMl) && (
                <p className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  {t(couple?.partner1TitleEn, couple?.partner1TitleMl)}
                </p>
              )}

              {t(couple?.partner1BioEn, couple?.partner1BioMl) && (
                <p className="text-xs text-charcoal-muted leading-relaxed pt-2">
                  {t(couple?.partner1BioEn, couple?.partner1BioMl)}
                </p>
              )}
            </div>
          </div>
        );

        const brideCard = (
          <div className="p-8 bg-ivory-surface border border-sand-border rounded-sm space-y-4 text-center sm:text-left flex flex-col justify-between shadow-sm">
            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-widest text-forest font-bold px-2.5 py-1 bg-sand/30 border border-sand-border rounded inline-block">
                {lang === 'ml' ? 'വധു' : 'The Bride'}
              </span>
              <h3 className="text-2xl font-serif text-forest font-bold">
                {brideName}
              </h3>

              {t(couple?.partner2TitleEn, couple?.partner2TitleMl) && (
                <p className="text-xs uppercase tracking-wider text-charcoal font-semibold">
                  {t(couple?.partner2TitleEn, couple?.partner2TitleMl)}
                </p>
              )}

              {t(couple?.partner2BioEn, couple?.partner2BioMl) && (
                <p className="text-xs text-charcoal-muted leading-relaxed pt-2">
                  {t(couple?.partner2BioEn, couple?.partner2BioMl)}
                </p>
              )}
            </div>
          </div>
        );

        const sectionNodes: Record<InvitationSectionKey, React.ReactNode> = {
          groom: groomCard,
          bride: brideCard,
          story: t(couple?.storyEn, couple?.storyMl) ? (
            <section key="story" className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
              <div className="p-8 sm:p-10 bg-ivory-surface border border-sand-border rounded-sm text-center space-y-4 max-w-3xl mx-auto shadow-sm">
                <Heart className="w-5 h-5 text-forest mx-auto" />
                <h3 className="font-serif text-2xl text-forest">
                  {lang === 'ml' ? 'ഞങ്ങളുടെ കഥയും കുടുംബാനുഗ്രഹവും' : 'Our Story & Shared Journey'}
                </h3>
                <p className="text-sm text-charcoal-muted leading-relaxed max-w-2xl mx-auto italic font-serif">
                  "{t(couple?.storyEn, couple?.storyMl)}"
                </p>
              </div>
            </section>
          ) : null,
          family: (invitation.familyMembers && invitation.familyMembers.length > 0) ? (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          <div className="text-center space-y-2">
            <span
              className="text-[10px] uppercase tracking-widest font-semibold block"
              style={{ color: activePalette.accent }}
            >
              {lang === 'ml' ? 'പാരമ്പര്യം' : 'Heritage & Blessings'}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-serif"
              style={{ color: activePalette.primary, fontFamily: headingFont }}
            >
              {lang === 'ml' ? 'കുടുംബാംഗങ്ങളും മുതിർന്നവരും' : 'Family & Respected Elders'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Groom's Family */}
            {groomFamily.length > 0 && (
              <div className="space-y-4">
                <div className="border-b pb-2" style={{ borderColor: activePalette.border }}>
                  <h3
                    className="font-serif text-lg font-bold flex items-center space-x-2"
                    style={{ color: activePalette.primary, fontFamily: headingFont }}
                  >
                    <Users className="w-4 h-4" style={{ color: activePalette.accent }} />
                    <span>
                      {lang === 'ml' ? 'വരന്റെ കുടുംബം' : "Groom's Family"}
                    </span>
                  </h3>
                </div>

                <div className="space-y-3">
                  {groomFamily.map((fam) => (
                    <div
                      key={fam.id}
                      className="p-4 bg-ivory-surface border border-sand-border rounded-sm space-y-1"
                    >
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-sm text-charcoal">
                          {t(fam.nameEn, fam.nameMl)}
                        </span>
                        <span className="text-[11px] font-mono text-forest uppercase tracking-wider">
                          {t(fam.relationEn, fam.relationMl)}
                        </span>
                      </div>
                      {t(fam.descriptionEn, fam.descriptionMl) && (
                        <p className="text-xs text-charcoal-muted italic">
                          {t(fam.descriptionEn, fam.descriptionMl)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bride's Family */}
            {brideFamily.length > 0 && (
              <div className="space-y-4">
                <div className="border-b pb-2" style={{ borderColor: activePalette.border }}>
                  <h3
                    className="font-serif text-lg font-bold flex items-center space-x-2"
                    style={{ color: activePalette.primary, fontFamily: headingFont }}
                  >
                    <Users className="w-4 h-4" style={{ color: activePalette.accent }} />
                    <span>
                      {lang === 'ml' ? 'വധുവിന്റെ കുടുംബം' : "Bride's Family"}
                    </span>
                  </h3>
                </div>

                <div className="space-y-3">
                  {brideFamily.map((fam) => (
                    <div
                      key={fam.id}
                      className="p-4 bg-ivory-surface border border-sand-border rounded-sm space-y-1"
                    >
                      <div className="flex justify-between items-baseline">
                        <span className="font-bold text-sm text-charcoal">
                          {t(fam.nameEn, fam.nameMl)}
                        </span>
                        <span className="text-[11px] font-mono text-forest uppercase tracking-wider">
                          {t(fam.relationEn, fam.relationMl)}
                        </span>
                      </div>
                      {t(fam.descriptionEn, fam.descriptionMl) && (
                        <p className="text-xs text-charcoal-muted italic">
                          {t(fam.descriptionEn, fam.descriptionMl)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Common Elders */}
          {commonFamily.length > 0 && (
            <div className="pt-4 max-w-2xl mx-auto space-y-3">
              <h3 className="font-serif text-center text-lg text-forest font-bold">
                {lang === 'ml' ? 'മുതിർന്നവർ' : 'Respected Elders & Patrons'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {commonFamily.map((fam) => (
                  <div
                    key={fam.id}
                    className="p-3.5 bg-ivory-surface border border-sand-border rounded-sm text-center"
                  >
                    <span className="font-bold text-sm text-charcoal block">
                      {t(fam.nameEn, fam.nameMl)}
                    </span>
                    <span className="text-xs text-charcoal-muted block">
                      {t(fam.relationEn, fam.relationMl)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
          ) : null,
          events: (invitation.events && invitation.events.length > 0) ? (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          <div className="text-center space-y-2">
            <span
              className="text-[10px] uppercase tracking-widest font-semibold block"
              style={{ color: activePalette.accent }}
            >
              {lang === 'ml' ? 'സമയക്രമം' : 'Auspicious Timeline'}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-serif"
              style={{ color: activePalette.primary, fontFamily: headingFont }}
            >
              {lang === 'ml' ? 'വിവാഹ ചടങ്ങുകൾ' : 'Ceremonial Events & Schedule'}
            </h2>
          </div>

          <div
            className={
              activeTemplate.eventLayout === 'grid-cards' ||
              activeTemplate.eventLayout === 'staggered-cards'
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                : activeTemplate.eventLayout === 'timeline-rail'
                ? 'space-y-6 pl-6 border-l-2 relative'
                : activeTemplate.eventLayout === 'minimal-list'
                ? 'divide-y border-y'
                : 'space-y-4'
            }
            style={
              activeTemplate.eventLayout === 'timeline-rail'
                ? { borderColor: activePalette.accent }
                : activeTemplate.eventLayout === 'minimal-list'
                ? { borderColor: activePalette.border }
                : undefined
            }
          >
            {invitation.events.map((ev, index) => {
              const evTitle = t(ev.titleEn, ev.titleMl, 'Ceremony');
              const evDesc = t(ev.descriptionEn, ev.descriptionMl);
              const dressCode = t(ev.dressCodeEn, ev.dressCodeMl);
              const startDate = new Date(ev.startTime);
              const isMinimal = activeTemplate.eventLayout === 'minimal-list';
              const isTimeline = activeTemplate.eventLayout === 'timeline-rail';
              const isStaggered = activeTemplate.eventLayout === 'staggered-cards';
              const isEditorial = activeTemplate.eventLayout === 'editorial-rows';

              return (
                <div
                  key={ev.id}
                  className={
                    isMinimal
                      ? 'py-6 px-2 space-y-3 transition-colors'
                      : `p-6 sm:p-8 bg-ivory-surface border border-sand-border rounded-sm shadow-sm space-y-4 hover:border-forest/50 transition-colors relative ${
                          isStaggered && index % 2 === 1 ? 'md:translate-y-6' : ''
                        } ${isEditorial ? 'sm:border-l-4' : ''}`
                  }
                  style={
                    isEditorial
                      ? { borderLeftColor: activePalette.accent }
                      : isMinimal
                      ? { borderColor: activePalette.border }
                      : undefined
                  }
                >
                  {isTimeline && (
                    <span
                      className="w-3.5 h-3.5 rounded-full border-2 absolute -left-[32px] top-8"
                      style={{
                        backgroundColor: activePalette.background,
                        borderColor: activePalette.accent,
                      }}
                    />
                  )}
                  <div
                    className={`flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-2 ${
                      isMinimal ? '' : 'border-b border-sand-border/60'
                    }`}
                  >
                    <div>
                      <span
                        className="text-[10px] uppercase font-mono tracking-widest font-semibold block mb-1"
                        style={{ color: isMinimal ? activePalette.accent : undefined }}
                      >
                        {lang === 'ml' ? `ചടങ്ങ് #${index + 1}` : `Ceremony #${index + 1}`} ·{' '}
                        {ev.eventType || 'Ritual'}
                      </span>
                      <h3
                        className={`font-serif text-2xl font-bold ${isMinimal ? '' : 'text-forest'}`}
                        style={
                          isMinimal
                            ? { color: activePalette.primary, fontFamily: headingFont }
                            : undefined
                        }
                      >
                        {evTitle}
                      </h3>
                    </div>

                    <div
                      className={`flex items-center space-x-2 text-xs font-mono px-3 py-1.5 rounded border w-fit ${
                        isMinimal ? '' : 'text-charcoal bg-sand/30 border-sand-border'
                      }`}
                      style={
                        isMinimal
                          ? {
                              color: activePalette.text,
                              backgroundColor: activePalette.surface,
                              borderColor: activePalette.border,
                            }
                          : undefined
                      }
                    >
                      <Clock className="w-3.5 h-3.5" style={{ color: isMinimal ? activePalette.accent : undefined }} />
                      <span>
                        {startDate.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {ev.endTime &&
                          ` - ${new Date(ev.endTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`}
                      </span>
                    </div>
                  </div>

                  {evDesc && (
                    <p
                      className={`text-xs leading-relaxed font-sans ${isMinimal ? '' : 'text-charcoal-muted'}`}
                      style={isMinimal ? { color: activePalette.mutedText } : undefined}
                    >
                      {evDesc}
                    </p>
                  )}

                  <div
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs border-t ${
                      isMinimal ? '' : 'text-charcoal-muted border-sand-border/40'
                    }`}
                    style={
                      isMinimal
                        ? { color: activePalette.mutedText, borderColor: activePalette.border }
                        : undefined
                    }
                  >
                    {dressCode && (
                      <div className="flex items-start space-x-2">
                        <span
                          className={`font-bold uppercase tracking-wider text-[10px] min-w-[70px] ${
                            isMinimal ? '' : 'text-charcoal'
                          }`}
                          style={isMinimal ? { color: activePalette.text } : undefined}
                        >
                          {lang === 'ml' ? 'വേഷം:' : 'Attire:'}
                        </span>
                        <span>{dressCode}</span>
                      </div>
                    )}

                    {ev.venue && (
                      <div className="flex items-start space-x-2 sm:justify-end">
                        <MapPin
                          className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${isMinimal ? '' : 'text-forest'}`}
                          style={isMinimal ? { color: activePalette.accent } : undefined}
                        />
                        <span
                          className={`font-medium ${isMinimal ? '' : 'text-forest'}`}
                          style={isMinimal ? { color: activePalette.primary } : undefined}
                        >
                          {t(ev.venue.nameEn, ev.venue.nameMl)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
          ) : null,
          venues: (invitation.venues && invitation.venues.length > 0) ? (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
          <div className="text-center space-y-2">
            <span
              className="text-[10px] uppercase tracking-widest font-semibold block"
              style={{ color: activePalette.accent }}
            >
              {lang === 'ml' ? 'സ്ഥാനം' : 'Destinations'}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-serif"
              style={{ color: activePalette.primary, fontFamily: headingFont }}
            >
              {lang === 'ml' ? 'വിവാഹ വേദി' : 'Location & Venues'}
            </h2>
          </div>

          <div className="space-y-6">
            {invitation.venues.map((venue) => {
              const vName = t(venue.nameEn, venue.nameMl, 'Wedding Venue');
              const vAddr = t(venue.addressEn, venue.addressMl);
              const vLandmark = t(venue.landmarkEn, venue.landmarkMl);

              return (
                <div
                  key={venue.id}
                  className="p-8 bg-ivory-surface border border-sand-border rounded-sm shadow-sm space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl text-forest font-bold">
                        {vName}
                      </h3>
                      <p className="text-xs text-charcoal-muted leading-relaxed max-w-lg">
                        {vAddr}
                        {venue.district && `, ${venue.district}`}
                        {venue.state && `, ${venue.state}`}
                        {venue.pincode && ` - ${venue.pincode}`}
                      </p>
                      {vLandmark && (
                        <p className="text-[11px] text-charcoal-muted italic pt-1">
                          {lang === 'ml' ? 'അടയാളം:' : 'Landmark:'} {vLandmark}
                        </p>
                      )}
                    </div>

                    {venue.googleMapsUrl && (
                      <a
                        href={venue.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all inline-flex items-center space-x-2 border border-forest-dark shadow-sm self-start sm:self-center"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ml' ? 'ഗൂഗിൾ മാപ്പിൽ കാണുക' : 'Open in Google Maps'}
                        </span>
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
          ) : null,
          gallery: (invitation.media && invitation.media.length > 0) ? (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="text-center space-y-2">
            <span
              className="text-[10px] uppercase tracking-widest font-semibold block"
              style={{ color: activePalette.accent }}
            >
              {lang === 'ml' ? 'ചിത്രങ്ങൾ' : 'Memories'}
            </span>
            <h2
              className="text-3xl sm:text-4xl font-serif"
              style={{ color: activePalette.primary, fontFamily: headingFont }}
            >
              {lang === 'ml' ? 'മനോഹര നിമിഷങ്ങൾ' : 'Moments & Photographs'}
            </h2>
            <p className="text-xs max-w-md mx-auto" style={{ color: activePalette.mutedText }}>
              {lang === 'ml'
                ? 'ഞങ്ങളുടെ പ്രത്യേക നിമിഷങ്ങളുടെ ഓർമ്മച്ചിത്രങ്ങൾ'
                : 'A curated collection of cherished milestones and memories.'}
            </p>
          </div>

          {/* Centered responsive grid of compact horizontal detail cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {invitation.media.map((item, index) => {
              const captionText = t(item.captionEn, item.captionMl);
              const formattedDate = item.createdAt
                ? new Date(item.createdAt).toLocaleDateString(lang === 'ml' ? 'ml-IN' : 'en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : null;

              // Title extraction: first line or phrase if multiple lines exist in caption
              let photoTitle = `${lang === 'ml' ? 'ചിത്രം' : 'Moment'} ${index + 1}`;
              let photoDescription = '';

              if (captionText) {
                if (captionText.includes('\n')) {
                  const parts = captionText.split('\n').filter((p) => p.trim());
                  photoTitle = parts[0];
                  photoDescription = parts.slice(1).join(' ');
                } else if (captionText.includes(' - ')) {
                  const parts = captionText.split(' - ');
                  photoTitle = parts[0];
                  photoDescription = parts.slice(1).join(' - ');
                } else {
                  photoTitle = captionText;
                }
              }

              return (
                <div
                  key={item.id}
                  className="bg-ivory border border-sand-border rounded-sm p-3.5 flex items-center space-x-3.5 shadow-sm hover:border-forest/40 hover:shadow-md transition-all group"
                >
                  {/* Left thumbnail: fixed-size around 90x90px with contained image */}
                  <div
                    onClick={() => setActivePhoto(item)}
                    className="w-[90px] h-[90px] min-w-[90px] min-h-[90px] rounded-sm bg-sand/20 border border-sand-border flex items-center justify-center p-1 overflow-hidden cursor-pointer relative group-hover:border-forest transition-colors flex-shrink-0"
                    title={lang === 'ml' ? 'വലുതായി കാണുക' : 'Click to view full photo'}
                  >
                    <img
                      src={resolveMediaUrl(item.url)}
                      alt={photoTitle}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 bg-forest/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-[9px] uppercase font-mono tracking-widest text-ivory bg-forest/80 px-1.5 py-0.5 rounded">
                        View
                      </span>
                    </div>
                  </div>

                  {/* Right side: Title, Caption/Description, Date */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        onClick={() => setActivePhoto(item)}
                        className="font-serif text-base font-bold text-forest truncate cursor-pointer hover:underline"
                      >
                        {photoTitle}
                      </h3>
                      {formattedDate && (
                        <span className="text-[10px] font-mono text-charcoal-muted uppercase flex-shrink-0">
                          {formattedDate}
                        </span>
                      )}
                    </div>

                    {photoDescription ? (
                      <p className="text-xs text-charcoal-muted line-clamp-2 leading-relaxed">
                        {photoDescription}
                      </p>
                    ) : (
                      <p className="text-[11px] text-charcoal-muted/80 italic">
                        {lang === 'ml' ? 'വിവാഹ ഓർമ്മച്ചിത്രം' : 'Wedding celebration photograph'}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => setActivePhoto(item)}
                      className="text-[10px] font-mono uppercase tracking-wider text-forest font-semibold hover:text-forest-light inline-flex items-center space-x-1 pt-0.5"
                    >
                      <span>{lang === 'ml' ? 'പൂർണ്ണ രൂപം കാണുക' : 'View Full Photo'}</span>
                      <span className="text-xs">→</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
          ) : null,
          rsvp: (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-ivory-surface border border-sand-border rounded-sm p-6 sm:p-10 shadow-sm space-y-8">
          {/* Section Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-sand/40 border border-sand-border text-[11px] uppercase tracking-widest text-forest font-semibold">
              <Heart className="w-3.5 h-3.5 text-forest" />
              <span>{lang === 'ml' ? 'സാന്നിധ്യം അറിയിക്കാം' : 'Guest Response'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif text-forest font-bold">
              {lang === 'ml' ? 'ഞങ്ങളോടൊപ്പം പങ്കുചേരൂ' : "We'd Love to Have You With Us"}
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed max-w-xl mx-auto">
              {lang === 'ml'
                ? 'ഞങ്ങളുടെ ഈ സന്തോഷദിനത്തിൽ താങ്കളുടെ സാന്നിധ്യം അവിസ്മരണീയമാകും. ദയവായി താങ്കളുടെ വിവരങ്ങൾ ഞങ്ങളുമായി പങ്കുവെക്കുക.'
                : 'Your presence would make our special day even more memorable. Kindly share your details with us.'}
            </p>
          </div>

          {/* Polite Confirmation Message */}
          {isGuestRegSubmitted ? (
            <div className="p-8 bg-sand/20 border border-sand-border rounded-sm text-center space-y-4 animate-fadeIn">
              <div className="w-12 h-12 mx-auto rounded-full bg-forest text-ivory flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-xl font-bold text-forest">
                  {lang === 'ml' ? 'ഹൃദയം നിറഞ്ഞ നന്ദി!' : 'Thank You!'}
                </h3>
                <p className="text-xs text-charcoal-muted max-w-md mx-auto leading-relaxed">
                  {guestRegFeedback?.message ||
                    (lang === 'ml'
                      ? 'താങ്കളുടെ വിവരങ്ങൾ വിജയകരമായി രേഖപ്പെടുത്തി. വിവാഹവേദിയിൽ കാണാൻ ഞങ്ങൾ ആകാംക്ഷയോടെ കാത്തിരിക്കുന്നു!'
                      : 'Your details have been warmly received. We eagerly look forward to celebrating together!')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsGuestRegSubmitted(false);
                  setGuestRegName('');
                  setGuestRegAddress('');
                  setGuestRegMobile('');
                  setGuestRegSide('');
                  setGuestRegNote('');
                  setGuestRegFeedback(null);
                }}
                className="inline-flex items-center space-x-1.5 text-xs text-forest underline hover:text-forest-light font-medium pt-2"
              >
                <span>{lang === 'ml' ? 'മറ്റൊരു പ്രതികരണം സമർപ്പിക്കുക' : 'Submit another response'}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleGuestRegSubmit} className="space-y-6">
              {/* Feedback Alert */}
              {guestRegFeedback && !guestRegFeedback.success && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-900 rounded-sm text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span>{guestRegFeedback.message}</span>
                </div>
              )}

              {/* 1. Name (Required) */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1.5">
                  {lang === 'ml' ? 'പൂർണ്ണ നാമം *' : 'Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={guestRegName}
                  onChange={(e) => setGuestRegName(e.target.value)}
                  placeholder={lang === 'ml' ? 'ഉദാ. രാഹുൽ മേനോൻ / സ്നേഹിതൻ' : 'e.g. Rahul Menon / Anjali Nair'}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest"
                />
              </div>

              {/* 2. Which side are you joining us from? (Required) */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-2">
                  {lang === 'ml'
                    ? 'ഏതു ഭാഗത്തുനിന്നാണ് താങ്കൾ പങ്കെടുക്കുന്നത്? *'
                    : 'Which side are you joining us from? *'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setGuestRegSide('BRIDE')}
                    className={`p-3.5 border rounded-sm text-left flex items-center justify-between transition-all cursor-pointer ${
                      guestRegSide === 'BRIDE'
                        ? 'bg-sand/40 border-forest text-forest shadow-xs'
                        : 'bg-ivory border-sand-border text-charcoal hover:border-forest/40'
                    }`}
                  >
                    <div className="space-y-0.5 pr-2">
                      <span className="text-xs font-serif font-bold block">
                        {lang === 'ml' ? "വധുവിന്റെ ഭാഗം (Bride's Side)" : "Bride's Side"}
                      </span>
                      <span className="text-[10px] text-charcoal-muted block">
                        {lang === 'ml' ? 'വധുവിന്റെ കുടുംബം / സുഹൃത്തുക്കൾ' : "Family, friends & guests of the bride"}
                      </span>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        guestRegSide === 'BRIDE' ? 'border-forest bg-forest text-ivory' : 'border-sand-border bg-white'
                      }`}
                    >
                      {guestRegSide === 'BRIDE' && <span className="w-1.5 h-1.5 rounded-full bg-ivory"></span>}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGuestRegSide('GROOM')}
                    className={`p-3.5 border rounded-sm text-left flex items-center justify-between transition-all cursor-pointer ${
                      guestRegSide === 'GROOM'
                        ? 'bg-sand/40 border-forest text-forest shadow-xs'
                        : 'bg-ivory border-sand-border text-charcoal hover:border-forest/40'
                    }`}
                  >
                    <div className="space-y-0.5 pr-2">
                      <span className="text-xs font-serif font-bold block">
                        {lang === 'ml' ? "വരന്റെ ഭാഗം (Groom's Side)" : "Groom's Side"}
                      </span>
                      <span className="text-[10px] text-charcoal-muted block">
                        {lang === 'ml' ? 'വരന്റെ കുടുംബം / സുഹൃത്തുക്കൾ' : "Family, friends & guests of the groom"}
                      </span>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        guestRegSide === 'GROOM' ? 'border-forest bg-forest text-ivory' : 'border-sand-border bg-white'
                      }`}
                    >
                      {guestRegSide === 'GROOM' && <span className="w-1.5 h-1.5 rounded-full bg-ivory"></span>}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGuestRegSide('COMMON')}
                    className={`p-3.5 border rounded-sm text-left flex items-center justify-between transition-all cursor-pointer ${
                      guestRegSide === 'COMMON'
                        ? 'bg-sand/40 border-forest text-forest shadow-xs'
                        : 'bg-ivory border-sand-border text-charcoal hover:border-forest/40'
                    }`}
                  >
                    <div className="space-y-0.5 pr-2">
                      <span className="text-xs font-serif font-bold block">
                        {lang === 'ml' ? 'പൊതു സുഹൃത്ത് (Common Friend)' : 'Common Friend'}
                      </span>
                      <span className="text-[10px] text-charcoal-muted block">
                        {lang === 'ml' ? 'വധുവിന്റെയും വരന്റെയും സുഹൃത്ത്' : 'Both Bride & Groom'}
                      </span>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center flex-shrink-0 ${
                        guestRegSide === 'COMMON' ? 'border-forest bg-forest text-ivory' : 'border-sand-border bg-white'
                      }`}
                    >
                      {guestRegSide === 'COMMON' && <span className="w-1.5 h-1.5 rounded-full bg-ivory"></span>}
                    </div>
                  </button>
                </div>
              </div>

              {/* 3. Mobile Number (Optional) & 4. Address (Optional) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1.5">
                    {lang === 'ml' ? 'മൊബൈൽ നമ്പർ (ഐച്ഛികം)' : 'Mobile Number (Optional)'}
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-charcoal-muted" />
                    <input
                      type="tel"
                      value={guestRegMobile}
                      onChange={(e) => setGuestRegMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3.5 py-2.5 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1.5">
                    {lang === 'ml' ? 'വിലാസം / സ്ഥലം (ഐച്ഛികം)' : 'Address (Optional)'}
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 absolute left-3 top-3 text-charcoal-muted" />
                    <input
                      type="text"
                      value={guestRegAddress}
                      onChange={(e) => setGuestRegAddress(e.target.value)}
                      placeholder={lang === 'ml' ? 'വീട്ടുപേര്, പ്രദേശം അല്ലെങ്കിൽ സ്ഥലം' : 'House, locality or town'}
                      className="w-full pl-9 pr-3.5 py-2.5 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
              </div>

              {/* 5. A Note for the Couple (Optional, Max 1000 Chars) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold">
                    {lang === 'ml' ? 'നവദമ്പതികൾക്കായി ഒരു സന്ദേശം (ഐച്ഛികം)' : 'A Note for the Couple (Optional)'}
                  </label>
                  <span className="text-[10px] font-mono text-charcoal-muted">
                    {1000 - guestRegNote.length} {lang === 'ml' ? 'അക്ഷരങ്ങൾ ബാക്കി' : 'characters remaining'}
                  </span>
                </div>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={guestRegNote}
                  onChange={(e) => setGuestRegNote(e.target.value)}
                  placeholder={
                    lang === 'ml'
                      ? 'നവദമ്പതികൾക്കായി താങ്കളുടെ ഹൃദ്യമായ ആശംസകൾ, പ്രാർത്ഥനകൾ, അല്ലെങ്കിൽ മറ്റ് വിവരങ്ങൾ ഇവിടെ രേഖപ്പെടുത്താം...'
                      : 'Write anything you wish — warm blessings, messages, memories or travel details for the couple...'
                  }
                  className="w-full p-3 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal placeholder-charcoal-muted/60 focus:outline-none focus:border-forest leading-relaxed"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmittingGuestReg}
                className="w-full py-3.5 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center justify-center space-x-2 border border-forest-dark shadow-sm active:scale-[0.99] disabled:opacity-80 cursor-pointer"
              >
                <Heart className="w-4 h-4 text-ivory" />
                <span>
                  {isSubmittingGuestReg
                    ? (lang === 'ml' ? 'സമർപ്പിക്കുന്നു...' : 'Sending Response...')
                    : (lang === 'ml' ? 'വിവരങ്ങൾ സമർപ്പിക്കുക' : 'Send Response')}
                </span>
              </button>

              {/* Privacy Reassurance Note */}
              <p className="text-[10px] text-center text-charcoal-muted">
                {lang === 'ml'
                  ? '✦ താങ്കൾ പങ്കുവെക്കുന്ന വിവരങ്ങളും ആശംസകളും പൂർണ്ണമായും സ്വകാര്യമായി സൂക്ഷിക്കുന്നതാണ്.'
                  : '✦ Your details and personal notes are kept strictly private and will only be viewed by the wedding hosts.'}
              </p>
            </form>
          )}
        </div>
      </section>
          ),
          gifts: invitation.enableGifts ? (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
            <div className="text-center space-y-3">
              <div
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-[11px] uppercase tracking-widest font-semibold"
                style={{
                  backgroundColor: activePalette.surface,
                  borderColor: activePalette.border,
                  color: activePalette.accent,
                }}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>{lang === 'ml' ? 'സ്നേഹോപഹാരം' : 'Voluntary Blessings'}</span>
              </div>
              <h2
                className="text-3xl sm:text-4xl font-serif font-normal"
                style={{ color: activePalette.primary, fontFamily: headingFont }}
              >
                {t(invitation.giftHeadingEn, invitation.giftHeadingMl, 'A Gift From the Heart')}
              </h2>
              <p
                className="text-xs sm:text-sm leading-relaxed max-w-xl mx-auto italic font-serif"
                style={{ color: activePalette.mutedText }}
              >
                "{t(
                  invitation.giftIntroEn,
                  invitation.giftIntroMl,
                  'Your presence is the greatest gift. If you wish to contribute towards our new journey together, we would be grateful for your blessings and support.'
                )}"
              </p>
            </div>

            <div className="max-w-xl mx-auto p-6 sm:p-8 bg-ivory-surface border border-sand-border rounded-sm shadow-sm space-y-6">
              {verifiedContribution && (
                <div className="p-4 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-1.5 animate-fadeIn">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0" />
                    <span className="font-serif font-bold text-sm text-emerald-900">
                      {lang === 'ml'
                        ? 'പേയ്‌മെന്റ് വിജയകരമായി സ്ഥിരീകരിച്ചു!'
                        : 'Payment Successful'}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {lang === 'ml'
                      ? `${verifiedContribution.contributorName}, താങ്കളുടെ ₹${verifiedContribution.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} സമ്മാന സംഭാവന സ്ഥിരീകരിച്ചു.`
                      : `Thank you, ${verifiedContribution.contributorName}! Your contribution of ₹${verifiedContribution.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} has been verified.`}
                  </p>
                  <div className="text-[11px] font-mono text-emerald-900 pt-1 flex flex-wrap gap-x-3 gap-y-1">
                    <span>Order: {verifiedContribution.orderId}</span>
                    {(verifiedContribution.utr || verifiedContribution.transactionReference) && (
                      <span>
                        Ref: {verifiedContribution.utr || verifiedContribution.transactionReference}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {giftFeedback && (
                <div
                  className={`p-4 rounded-sm text-xs space-y-1 transition-all ${
                    giftFeedback.success
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-950'
                      : 'bg-red-50 border border-red-300 text-red-950'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {giftFeedback.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-700 flex-shrink-0 mt-0.5" />
                    )}
                    <span className="leading-relaxed">{giftFeedback.message}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleGiftSubmit} className="space-y-5">
                {/* Amount Selection */}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-2.5">
                    {lang === 'ml' ? 'സംഭാവന തുക തിരഞ്ഞെടുക്കുക (₹)' : 'Choose Contribution Amount (₹)'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(invitation.suggestedGiftAmounts && invitation.suggestedGiftAmounts.length > 0
                      ? invitation.suggestedGiftAmounts
                      : [200, 500, 2000]
                    ).map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setSelectedGiftAmount(amt);
                          setCustomGiftAmount('');
                        }}
                        className={`py-2.5 px-3 rounded-sm border text-xs font-mono font-bold transition-all ${
                          selectedGiftAmount === amt
                            ? 'bg-forest text-ivory border-forest shadow-sm'
                            : 'bg-ivory border-sand-border text-charcoal hover:border-forest/50'
                        }`}
                      >
                        ₹{amt.toLocaleString('en-IN')}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedGiftAmount('custom')}
                      className={`py-2.5 px-3 rounded-sm border text-xs uppercase tracking-wider font-semibold transition-all ${
                        selectedGiftAmount === 'custom'
                          ? 'bg-forest text-ivory border-forest shadow-sm'
                          : 'bg-ivory border-sand-border text-charcoal hover:border-forest/50'
                      }`}
                    >
                      {lang === 'ml' ? 'മറ്റൊരു തുക' : 'Custom'}
                    </button>
                  </div>

                  {selectedGiftAmount === 'custom' && (
                    <div className="mt-3 relative">
                      <IndianRupee className="w-4 h-4 absolute left-3 top-2.5 text-charcoal-muted" />
                      <input
                        type="number"
                        min="1"
                        step="10"
                        value={customGiftAmount}
                        onChange={(e) => setCustomGiftAmount(e.target.value)}
                        placeholder={lang === 'ml' ? 'തുക രേഖപ്പെടുത്തുക' : 'Enter custom amount'}
                        className="w-full pl-9 pr-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs font-mono text-charcoal focus:outline-none focus:border-forest"
                        required
                      />
                    </div>
                  )}
                </div>

                {/* Contributor Details */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1">
                      {lang === 'ml' ? 'താങ്കളുടെ പേര് *' : 'Your Full Name *'}
                    </label>
                    <input
                      type="text"
                      value={contributorName}
                      onChange={(e) => setContributorName(e.target.value)}
                      placeholder={lang === 'ml' ? 'പേര്' : 'Full name'}
                      className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal focus:outline-none focus:border-forest"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1">
                        {lang === 'ml' ? 'ഫോൺ നമ്പർ' : 'Mobile Number'}
                      </label>
                      <input
                        type="tel"
                        value={contributorPhone}
                        onChange={(e) => setContributorPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1">
                        {lang === 'ml' ? 'ഇമെയിൽ (ഐച്ഛികം)' : 'Email (Optional)'}
                      </label>
                      <input
                        type="email"
                        value={contributorEmail}
                        onChange={(e) => setContributorEmail(e.target.value)}
                        placeholder="guest@example.com"
                        className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1">
                      {lang === 'ml' ? 'ആശംസാ സന്ദേശം' : 'Blessings & Personal Wishes'}
                    </label>
                    <textarea
                      rows={2}
                      value={giftWishes}
                      onChange={(e) => setGiftWishes(e.target.value)}
                      placeholder={
                        lang === 'ml'
                          ? 'നവദമ്പതികൾക്ക് താങ്കളുടെ ഹൃദ്യമായ ആശംസകൾ...'
                          : 'Write a warm blessing for the bride and groom...'
                      }
                      className="w-full p-2.5 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal focus:outline-none focus:border-forest leading-relaxed"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingGift}
                  className="w-full py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center justify-center space-x-2 border border-forest-dark shadow-sm"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>
                    {isSubmittingGift
                      ? lang === 'ml'
                        ? 'സമർപ്പിക്കുന്നു...'
                        : 'Processing...'
                      : lang === 'ml'
                      ? 'സമ്മാന സംഭാവന സമർപ്പിക്കുക'
                      : 'Contribute Blessings'}
                  </span>
                </button>

                <p className="text-[10px] text-center text-charcoal-muted">
                  {lang === 'ml'
                    ? 'ഈ സംഭാവന പൂർണ്ണമായും സ്വമേധയാ ഉള്ളതാണ്. താങ്കളുടെ സാന്നിധ്യവും പ്രാർത്ഥനകളുമാണ് ഞങ്ങൾക്ക് ഏറ്റവും പ്രധാനപ്പെട്ടത്.'
                    : 'Contributions are entirely voluntary. Your presence and heartfelt prayers remain our greatest gift.'}
                </p>
              </form>
            </div>
          </section>
          ) : null,
          sponsors: (invitation.sponsors && invitation.sponsors.length > 0) ? (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-10">
            <div className="text-center space-y-2">
              <div
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border text-[11px] uppercase tracking-widest font-semibold"
                style={{
                  backgroundColor: activePalette.surface,
                  borderColor: activePalette.border,
                  color: activePalette.accent,
                }}
              >
                <Award className="w-3.5 h-3.5" />
                <span>{lang === 'ml' ? 'സഹകാരികൾ' : 'Wedding Partners'}</span>
              </div>
              <h2
                className="text-3xl sm:text-4xl font-serif"
                style={{ color: activePalette.primary, fontFamily: headingFont }}
              >
                {lang === 'ml' ? 'ഞങ്ങളുടെ വിവാഹ പങ്കാളികൾ' : 'Our Wedding Partners'}
              </h2>
              <p
                className="text-xs sm:text-sm leading-relaxed max-w-xl mx-auto italic font-serif"
                style={{ color: activePalette.mutedText }}
              >
                "{lang === 'ml'
                  ? 'ഞങ്ങളുടെ ഈ മംഗളദിനം അവിസ്മരണീയമാക്കാൻ സഹായിച്ച എല്ലാ സഹകാരികൾക്കും സുഹൃത്തുക്കൾക്കും ഹൃദയം നിറഞ്ഞ നന്ദി.'
                  : 'We are grateful to the wonderful people and businesses who helped make our celebration special.'}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {invitation.sponsors.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="p-6 bg-ivory-surface border border-sand-border rounded-sm shadow-sm flex flex-col justify-between space-y-4 hover:border-forest/50 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-forest font-semibold px-2 py-0.5 bg-sand/40 border border-sand-border rounded">
                        {sponsor.category || sponsor.sponsorType || 'Partner'}
                      </span>

                      {t(sponsor.discountOfferEn, sponsor.discountOfferMl) && (
                        <span className="inline-flex items-center space-x-1 text-[10px] uppercase font-mono px-2 py-0.5 bg-forest text-ivory rounded font-semibold">
                          <Tag className="w-2.5 h-2.5" />
                          <span>Offer</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-3.5 pt-1">
                      {sponsor.logoUrl ? (
                        <div className="w-14 h-14 rounded border border-sand-border bg-ivory flex items-center justify-center p-1 overflow-hidden flex-shrink-0 relative">
                          <img
                            src={resolveMediaUrl(sponsor.logoUrl)}
                            alt={t(sponsor.nameEn, sponsor.nameMl)}
                            className="max-w-full max-h-full object-contain"
                            onError={(e) => {
                              // If image fails to load, gracefully fall back to initial letter
                              const img = e.currentTarget;
                              img.style.display = 'none';
                              const parent = img.parentElement;
                              if (parent && !parent.querySelector('.logo-fallback')) {
                                const fallback = document.createElement('div');
                                fallback.className = 'w-full h-full flex items-center justify-center text-forest font-serif font-bold text-lg logo-fallback bg-sand/30';
                                fallback.innerText = t(sponsor.nameEn, sponsor.nameMl).charAt(0);
                                parent.appendChild(fallback);
                              }
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded bg-sand/30 border border-sand-border flex items-center justify-center text-forest font-serif font-bold text-lg flex-shrink-0">
                          {t(sponsor.nameEn, sponsor.nameMl).charAt(0)}
                        </div>
                      )}

                      <div>
                        <h3 className="font-serif text-lg font-bold text-forest">
                          {t(sponsor.nameEn, sponsor.nameMl)}
                        </h3>
                        {sponsor.socialLinks && (
                          <span className="text-[11px] font-mono text-charcoal-muted block">
                            {sponsor.socialLinks}
                          </span>
                        )}
                      </div>
                    </div>

                    {t(sponsor.descriptionEn, sponsor.descriptionMl) && (
                      <p className="text-xs text-charcoal-muted leading-relaxed font-sans pt-1">
                        {t(sponsor.descriptionEn, sponsor.descriptionMl)}
                      </p>
                    )}

                    {t(sponsor.discountOfferEn, sponsor.discountOfferMl) && (
                      <div className="p-2.5 bg-sand/20 border border-sand-border/70 rounded text-[11px] text-forest font-medium">
                        ✦ {t(sponsor.discountOfferEn, sponsor.discountOfferMl)}
                      </div>
                    )}
                  </div>

                  {/* Links / Contact bar */}
                  <div className="pt-3 border-t border-sand-border/60 flex items-center justify-between text-xs text-charcoal-muted">
                    <div className="flex items-center space-x-3">
                      {sponsor.contactPhone && (
                        <a
                          href={`tel:${sponsor.contactPhone}`}
                          className="hover:text-forest inline-flex items-center space-x-1"
                          title="Call partner"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline text-[11px]">{sponsor.contactPhone}</span>
                        </a>
                      )}
                      {sponsor.contactEmail && (
                        <a
                          href={`mailto:${sponsor.contactEmail}`}
                          className="hover:text-forest inline-flex items-center space-x-1"
                          title="Email partner"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {sponsor.websiteUrl && (
                      <a
                        href={sponsor.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-forest hover:underline font-mono text-[11px]"
                      >
                        <span>{lang === 'ml' ? 'വെബ്സൈറ്റ്' : 'Visit Site'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
          ) : null,
        };

        const output: React.ReactNode[] = [];
        for (let i = 0; i < orderedSections.length; i++) {
          const key = orderedSections[i];
          if (!isSectionVisible(sectionVisibility, key)) continue;

          // Pair Groom & Bride side-by-side when adjacent and both visible
          const nextKey = orderedSections[i + 1];
          if (
            (key === 'groom' && nextKey === 'bride' && isSectionVisible(sectionVisibility, 'bride')) ||
            (key === 'bride' && nextKey === 'groom' && isSectionVisible(sectionVisibility, 'groom'))
          ) {
            output.push(renderSectionDivider(`${key}-${nextKey}`));
            output.push(
              <section key={`${key}-${nextKey}`} className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
                <div className="text-center space-y-2">
                  <span className="text-[10px] uppercase tracking-widest font-semibold block" style={{ color: activePalette.accent }}>
                    {lang === 'ml' ? 'വധൂവരന്മാർ' : 'The Betrothed'}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-serif" style={{ fontFamily: headingFont, color: activePalette.primary }}>
                    {lang === 'ml' ? 'വരനും വധുവും' : 'The Bride & Groom'}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {sectionNodes[key]}
                  {sectionNodes[nextKey]}
                </div>
              </section>
            );
            i++; // Skip paired nextKey
            continue;
          }

          if (key === 'groom' || key === 'bride') {
            output.push(renderSectionDivider(key));
            output.push(
              <section key={key} className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
                {sectionNodes[key]}
              </section>
            );
            continue;
          }

          const node = sectionNodes[key];
          if (node) {
            output.push(renderSectionDivider(key));
            output.push(<React.Fragment key={key}>{node}</React.Fragment>);
          }
        }
        return output;
      })()}

      {/* LIGHTBOX MODAL */}
      {activePhoto && (
        <div className="fixed inset-0 z-50 bg-charcoal/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] bg-ivory rounded-sm border border-sand p-2 shadow-2xl flex flex-col items-center">
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute -top-10 right-0 text-ivory hover:text-sand text-xs uppercase tracking-widest flex items-center space-x-1"
            >
              <X className="w-5 h-5" />
              <span>{lang === 'ml' ? 'അടയ്ക്കുക' : 'Close'}</span>
            </button>
            <img
              src={resolveMediaUrl(activePhoto.url)}
              alt="Full Preview"
              className="max-h-[80vh] w-auto object-contain rounded-sm"
            />
            {t(activePhoto.captionEn, activePhoto.captionMl) && (
              <p className="text-xs text-charcoal text-center mt-2 italic font-serif">
                {t(activePhoto.captionEn, activePhoto.captionMl)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-sand-border py-10 bg-ivory-surface text-center space-y-3 text-xs text-charcoal-muted">
        <p className="font-serif italic text-forest text-base">
          {lang === 'ml'
            ? 'ശുഭവിവാഹം · രണ്ട് മനസ്സുകളുടെ പവിത്ര സംഗമം'
            : 'Sacred Union · Crafted with Swiss Typographical Precision'}
        </p>
        <p className="text-[11px] font-mono">
          © {new Date().getFullYear()} {groomName} & {brideName}
        </p>
      </footer>

      {/* LIVE REAL-TIME UPI CHECKOUT MODAL */}
      {activeCheckoutSession && (
        <UpiCheckoutModal
          isOpen={Boolean(activeCheckoutSession)}
          onClose={() => setActiveCheckoutSession(null)}
          contributionId={activeCheckoutSession.contributionId}
          orderId={activeCheckoutSession.orderId}
          transactionReference={activeCheckoutSession.transactionReference}
          gateway={activeCheckoutSession.gateway}
          amount={activeCheckoutSession.amount}
          contributorName={activeCheckoutSession.contributorName}
          upiUri={activeCheckoutSession.upiUri}
          checkoutUrl={activeCheckoutSession.checkoutUrl}
          payeeVpa={activeCheckoutSession.payeeVpa}
          payeeName={activeCheckoutSession.payeeName}
          lang={lang}
          onPaymentReconciled={(details) => {
            if (details) {
              setVerifiedContribution({
                amount: details.amount,
                orderId: details.orderId,
                transactionReference: details.transactionReference,
                utr: details.utr,
                contributorName: activeCheckoutSession.contributorName,
              });
            }
          }}
        />
      )}
    </div>
  );
};
