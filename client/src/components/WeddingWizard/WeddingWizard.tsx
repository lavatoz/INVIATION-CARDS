import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { CreateInvitationPayload, FamilySide } from '../../types';
import { BilingualInput } from '../BilingualInput';
import {
  WEDDING_TEMPLATES,
  getTemplateById,
  InvitationTemplateConfig,
} from '../../data/templates';
import { normalizeSectionOrder } from '../../data/sectionConfig';
import { TemplateGallery } from '../Templates/TemplateGallery';
import { TemplatePreviewRenderer } from '../Templates/TemplatePreviewRenderer';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  AlertCircle,
  Clock,
  Sparkles,
  Palette,
  Eye,
  Share2,
  Monitor,
  Smartphone,
  Music,
  Copy,
  ExternalLink,
  Edit3,
  Heart,
  Users,
} from 'lucide-react';

interface WeddingWizardProps {
  onCancel: () => void;
  onSuccess: (invitationId: string) => void;
  onViewPublic?: (slug: string) => void;
}

const TOTAL_STEPS = 5;
const WIZARD_DRAFT_KEY = 'wedding_wizard_draft_v1';
const PENDING_TEMPLATE_KEY = 'pending_template_id';

const STEP_DEFINITIONS = [
  { number: 1, title: 'Choose Template', short: 'Template', icon: Sparkles },
  { number: 2, title: 'Customize Design', short: 'Design', icon: Palette },
  { number: 3, title: 'Add Wedding Details', short: 'Details', icon: Calendar },
  { number: 4, title: 'Preview Invitation', short: 'Preview', icon: Eye },
  { number: 5, title: 'Publish & Share', short: 'Publish', icon: Share2 },
];

interface LocalFamilyMember {
  id: string;
  nameEn: string;
  nameMl: string;
  relationEn: string;
  relationMl: string;
  descriptionEn: string;
  descriptionMl: string;
  side: FamilySide;
}

interface LocalVenue {
  tempId: string;
  nameEn: string;
  nameMl: string;
  addressEn: string;
  addressMl: string;
  district: string;
  state: string;
  pincode: string;
  landmarkEn: string;
  landmarkMl: string;
  googleMapsUrl: string;
  capacity?: number;
}

interface LocalEvent {
  id: string;
  titleEn: string;
  titleMl: string;
  eventType: string;
  descriptionEn: string;
  descriptionMl: string;
  date: string;
  startTime: string;
  endTime: string;
  dressCodeEn: string;
  dressCodeMl: string;
  venueIndex: number;
}

function loadSavedDraft(): any {
  try {
    const raw = localStorage.getItem(WIZARD_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const WeddingWizard: React.FC<WeddingWizardProps> = ({
  onCancel,
  onSuccess,
  onViewPublic,
}) => {
  const savedDraft = loadSavedDraft();
  const pendingTemplateId = localStorage.getItem(PENDING_TEMPLATE_KEY);
  const initialTemplate = getTemplateById(
    pendingTemplateId || savedDraft?.selectedTemplateId || WEDDING_TEMPLATES[0].id
  );

  // If user just came from landing page after picking a template, start on Step 2 (Customize Design) or Step 1 with it selected
  const [currentStep, setCurrentStep] = useState<number>(
    savedDraft?.currentStep && savedDraft.currentStep >= 1 && savedDraft.currentStep <= TOTAL_STEPS
      ? savedDraft.currentStep
      : pendingTemplateId
      ? 2
      : 1
  );

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // --- Step 1 & 2: Template & Design Customization ---
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(initialTemplate.id);
  const [fontPairing, setFontPairing] = useState<'cormorant-lato' | 'playfair-jakarta'>(
    savedDraft?.fontPairing || initialTemplate.fontPairing
  );
  const [accentColor, setAccentColor] = useState<string>(
    savedDraft?.accentColor || initialTemplate.palette.accent
  );
  const [coverStyle, setCoverStyle] = useState<string>(
    savedDraft?.coverStyle || initialTemplate.heroLayout
  );
  const [enableMusic, setEnableMusic] = useState<boolean>(Boolean(savedDraft?.enableMusic));
  const [musicUrl, setMusicUrl] = useState<string>(savedDraft?.musicUrl || '');

  // --- Step 3: Wedding Details ---
  const [titleEn, setTitleEn] = useState<string>(savedDraft?.titleEn || '');
  const [titleMl, setTitleMl] = useState<string>(savedDraft?.titleMl || '');
  const [groomNameEn, setGroomNameEn] = useState<string>(savedDraft?.groomNameEn || '');
  const [groomNameMl, setGroomNameMl] = useState<string>(savedDraft?.groomNameMl || '');
  const [brideNameEn, setBrideNameEn] = useState<string>(savedDraft?.brideNameEn || '');
  const [brideNameMl, setBrideNameMl] = useState<string>(savedDraft?.brideNameMl || '');
  const [weddingDate, setWeddingDate] = useState<string>(savedDraft?.weddingDate || '');
  const [slug, setSlug] = useState<string>(savedDraft?.slug || '');
  const [slugChecking, setSlugChecking] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [slugError, setSlugError] = useState<string | null>(null);
  const [isSlugUserModified, setIsSlugUserModified] = useState<boolean>(
    Boolean(savedDraft?.isSlugUserModified)
  );

  const [groomTitleEn, setGroomTitleEn] = useState<string>(savedDraft?.groomTitleEn || '');
  const [groomTitleMl, setGroomTitleMl] = useState<string>(savedDraft?.groomTitleMl || '');
  const [groomBioEn, setGroomBioEn] = useState<string>(savedDraft?.groomBioEn || '');
  const [groomBioMl, setGroomBioMl] = useState<string>(savedDraft?.groomBioMl || '');

  const [brideTitleEn, setBrideTitleEn] = useState<string>(savedDraft?.brideTitleEn || '');
  const [brideTitleMl, setBrideTitleMl] = useState<string>(savedDraft?.brideTitleMl || '');
  const [brideBioEn, setBrideBioEn] = useState<string>(savedDraft?.brideBioEn || '');
  const [brideBioMl, setBrideBioMl] = useState<string>(savedDraft?.brideBioMl || '');

  const [storyEn, setStoryEn] = useState<string>(savedDraft?.storyEn || '');
  const [storyMl, setStoryMl] = useState<string>(savedDraft?.storyMl || '');

  const [familyMembers, setFamilyMembers] = useState<LocalFamilyMember[]>(
    savedDraft?.familyMembers || [
      {
        id: 'fam-1',
        nameEn: '',
        nameMl: '',
        relationEn: 'Father of the Groom',
        relationMl: 'വരന്റെ പിതാവ്',
        descriptionEn: '',
        descriptionMl: '',
        side: 'GROOM',
      },
      {
        id: 'fam-2',
        nameEn: '',
        nameMl: '',
        relationEn: 'Mother of the Bride',
        relationMl: 'വധുവിന്റെ മാതാവ്',
        descriptionEn: '',
        descriptionMl: '',
        side: 'BRIDE',
      },
    ]
  );

  const [venues, setVenues] = useState<LocalVenue[]>(
    savedDraft?.venues || [
      {
        tempId: 'venue-1',
        nameEn: '',
        nameMl: '',
        addressEn: '',
        addressMl: '',
        district: 'Ernakulam',
        state: 'Kerala',
        pincode: '',
        landmarkEn: '',
        landmarkMl: '',
        googleMapsUrl: '',
      },
    ]
  );

  const [events, setEvents] = useState<LocalEvent[]>(
    savedDraft?.events || [
      {
        id: 'event-1',
        titleEn: 'Muhurtham & Sacred Ceremony',
        titleMl: 'മുഹൂർത്തവും താലികെട്ടും',
        eventType: 'Muhurtham',
        descriptionEn: 'The traditional auspicious ceremony uniting two souls.',
        descriptionMl: 'പാരമ്പര്യ ആചാരങ്ങളോടെ നടക്കുന്ന പവിത്രമായ വിവാഹ മുഹൂർത്തം.',
        date: '',
        startTime: '10:30',
        endTime: '12:00',
        dressCodeEn: 'Traditional Kerala Kasavu / Formal Attire',
        dressCodeMl: 'കേരളീയ പരമ്പരാഗത വേഷം',
        venueIndex: 0,
      },
      {
        id: 'event-2',
        titleEn: 'Sadhya & Reception',
        titleMl: 'സദ്യയും സ്നേഹവിരുന്നും',
        eventType: 'Reception',
        descriptionEn: 'Grand traditional feast served on plantain leaves followed by reception.',
        descriptionMl: 'വിഭവസമൃദ്ധമായ പരമ്പരാഗത കേരള സദ്യയും വിരുന്നും.',
        date: '',
        startTime: '12:30',
        endTime: '15:30',
        dressCodeEn: 'Festive / Traditional',
        dressCodeMl: 'പരമ്പരാഗത വേഷം',
        venueIndex: 0,
      },
    ]
  );

  // --- Step 4 Preview State ---
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // --- Step 5 Created State ---
  const [createdInvitation, setCreatedInvitation] = useState<{
    id: string;
    slug: string;
    isPublished: boolean;
  } | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const activeTemplate = getTemplateById(selectedTemplateId);

  // Save draft to localStorage whenever form state changes
  useEffect(() => {
    if (createdInvitation) return;
    try {
      localStorage.setItem(
        WIZARD_DRAFT_KEY,
        JSON.stringify({
          currentStep,
          selectedTemplateId,
          fontPairing,
          accentColor,
          coverStyle,
          enableMusic,
          musicUrl,
          titleEn,
          titleMl,
          groomNameEn,
          groomNameMl,
          brideNameEn,
          brideNameMl,
          weddingDate,
          slug,
          isSlugUserModified,
          groomTitleEn,
          groomTitleMl,
          groomBioEn,
          groomBioMl,
          brideTitleEn,
          brideTitleMl,
          brideBioEn,
          brideBioMl,
          storyEn,
          storyMl,
          familyMembers,
          venues,
          events,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    createdInvitation,
    currentStep,
    selectedTemplateId,
    fontPairing,
    accentColor,
    coverStyle,
    enableMusic,
    musicUrl,
    titleEn,
    titleMl,
    groomNameEn,
    groomNameMl,
    brideNameEn,
    brideNameMl,
    weddingDate,
    slug,
    isSlugUserModified,
    groomTitleEn,
    groomTitleMl,
    groomBioEn,
    groomBioMl,
    brideTitleEn,
    brideTitleMl,
    brideBioEn,
    brideBioMl,
    storyEn,
    storyMl,
    familyMembers,
    venues,
    events,
  ]);

  // Auto-generate suggested slug when names or title change if user hasn't typed custom slug
  useEffect(() => {
    if (!isSlugUserModified && (groomNameEn || brideNameEn || titleEn)) {
      const base =
        groomNameEn && brideNameEn
          ? `${groomNameEn}-and-${brideNameEn}`
          : titleEn || 'wedding';
      const clean = base
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(clean);
    }
  }, [groomNameEn, brideNameEn, titleEn, isSlugUserModified]);

  // Debounced slug check
  useEffect(() => {
    if (!slug || slug.length < 3) {
      setSlugAvailable(null);
      setSlugError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setSlugChecking(true);
      try {
        const res = await api.checkSlug(slug);
        setSlugAvailable(res.available);
        setSlugError(res.available ? null : res.message || 'Slug already taken');
      } catch (err: any) {
        setSlugAvailable(false);
        setSlugError(err.message || 'Error checking slug');
      } finally {
        setSlugChecking(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [slug]);

  const handleSelectTemplate = (tpl: InvitationTemplateConfig) => {
    setSelectedTemplateId(tpl.id);
    setFontPairing(tpl.fontPairing);
    setAccentColor(tpl.palette.accent);
    setCoverStyle(tpl.heroLayout);
    localStorage.setItem(PENDING_TEMPLATE_KEY, tpl.id);
    if (currentStep === 1) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Family helpers
  const addFamilyMember = (side: FamilySide) => {
    setFamilyMembers((prev) => [
      ...prev,
      {
        id: `fam-${Date.now()}`,
        nameEn: '',
        nameMl: '',
        relationEn: side === 'GROOM' ? "Groom's Family" : "Bride's Family",
        relationMl: side === 'GROOM' ? 'വരന്റെ കുടുംബം' : 'വധുവിന്റെ കുടുംബം',
        descriptionEn: '',
        descriptionMl: '',
        side,
      },
    ]);
  };

  const removeFamilyMember = (id: string) => {
    setFamilyMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const updateFamilyMember = (id: string, field: keyof LocalFamilyMember, value: string) => {
    setFamilyMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  // Venue helpers
  const addVenue = () => {
    setVenues((prev) => [
      ...prev,
      {
        tempId: `venue-${Date.now()}`,
        nameEn: '',
        nameMl: '',
        addressEn: '',
        addressMl: '',
        district: 'Ernakulam',
        state: 'Kerala',
        pincode: '',
        landmarkEn: '',
        landmarkMl: '',
        googleMapsUrl: '',
      },
    ]);
  };

  const removeVenue = (tempId: string) => {
    if (venues.length === 1) return;
    setVenues((prev) => prev.filter((v) => v.tempId !== tempId));
  };

  const updateVenue = (tempId: string, field: keyof LocalVenue, value: any) => {
    setVenues((prev) =>
      prev.map((v) => (v.tempId === tempId ? { ...v, [field]: value } : v))
    );
  };

  // Event helpers
  const addEvent = () => {
    setEvents((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        titleEn: '',
        titleMl: '',
        eventType: 'Ceremony',
        descriptionEn: '',
        descriptionMl: '',
        date: weddingDate || '',
        startTime: '18:00',
        endTime: '21:00',
        dressCodeEn: '',
        dressCodeMl: '',
        venueIndex: 0,
      },
    ]);
  };

  const removeEvent = (id: string) => {
    if (events.length === 1) return;
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const updateEvent = (id: string, field: keyof LocalEvent, value: any) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  // --- Step Validation ---
  const validateStep = (step: number): boolean => {
    setFormError(null);

    if (step === 3) {
      if (!titleEn.trim()) {
        setFormError('Please enter a wedding title in English.');
        return false;
      }
      if (!groomNameEn.trim()) {
        setFormError("Please enter the groom's name in English.");
        return false;
      }
      if (!brideNameEn.trim()) {
        setFormError("Please enter the bride's name in English.");
        return false;
      }
      if (!slug.trim() || slug.trim().length < 3) {
        setFormError('Please provide a unique invitation URL slug (at least 3 characters).');
        return false;
      }
      if (slugAvailable === false) {
        setFormError('The chosen URL slug is already taken. Please pick another.');
        return false;
      }
      for (let i = 0; i < events.length; i++) {
        if (!events[i].titleEn.trim()) {
          setFormError(`Event #${i + 1} requires an event title in English.`);
          return false;
        }
      }
      for (let i = 0; i < venues.length; i++) {
        if (!venues[i].nameEn.trim() || !venues[i].addressEn.trim()) {
          setFormError(`Venue #${i + 1} requires a venue name and address in English.`);
          return false;
        }
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setFormError(null);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Final Creation (Draft or Immediate Publish)
  const handleCreateInvitation = async (publishImmediately: boolean) => {
    if (!validateStep(3)) {
      setCurrentStep(3);
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      const formattedEvents = events.map((ev, idx) => {
        const evDate = ev.date || weddingDate || new Date().toISOString().split('T')[0];
        const startIso = new Date(`${evDate}T${ev.startTime || '10:00'}:00`).toISOString();
        const endIso = ev.endTime ? new Date(`${evDate}T${ev.endTime}:00`).toISOString() : null;

        return {
          titleEn: ev.titleEn.trim(),
          titleMl: ev.titleMl.trim() || null,
          eventType: ev.eventType || null,
          descriptionEn: ev.descriptionEn.trim() || null,
          descriptionMl: ev.descriptionMl.trim() || null,
          startTime: startIso,
          endTime: endIso,
          dressCodeEn: ev.dressCodeEn.trim() || null,
          dressCodeMl: ev.dressCodeMl.trim() || null,
          sortOrder: idx,
          venueIndex: ev.venueIndex,
        };
      });

      const validFamilyMembers = familyMembers
        .filter((m) => m.nameEn.trim())
        .map((m, idx) => ({
          nameEn: m.nameEn.trim(),
          nameMl: m.nameMl.trim() || null,
          relationEn: m.relationEn.trim(),
          relationMl: m.relationMl.trim() || null,
          descriptionEn: m.descriptionEn.trim() || null,
          descriptionMl: m.descriptionMl.trim() || null,
          side: m.side,
          sortOrder: idx,
        }));

      const formattedVenues = venues.map((v) => ({
        tempId: v.tempId,
        nameEn: v.nameEn.trim(),
        nameMl: v.nameMl.trim() || null,
        addressEn: v.addressEn.trim(),
        addressMl: v.addressMl.trim() || null,
        district: v.district.trim() || null,
        state: v.state.trim() || null,
        pincode: v.pincode.trim() || null,
        landmarkEn: v.landmarkEn.trim() || null,
        landmarkMl: v.landmarkMl.trim() || null,
        googleMapsUrl: v.googleMapsUrl.trim() || null,
        capacity: v.capacity || null,
      }));

      const designSettingsPayload = {
        theme: selectedTemplateId,
        fontPairing,
        accentColor,
        coverStyle,
        enableMusic,
        musicUrl: musicUrl.trim() || undefined,
        sectionOrder: normalizeSectionOrder(activeTemplate.defaultSectionOrder),
      };

      const payload: CreateInvitationPayload = {
        basic: {
          titleEn: titleEn.trim(),
          titleMl: titleMl.trim() || null,
          slug: slug.trim().toLowerCase(),
          weddingDate: weddingDate ? new Date(weddingDate).toISOString() : null,
          descriptionEn: `Wedding of ${groomNameEn} & ${brideNameEn}`,
          descriptionMl: `${groomNameMl || groomNameEn} & ${brideNameMl || brideNameEn} ശുഭവിവാഹം`,
        },
        couple: {
          groomNameEn: groomNameEn.trim(),
          groomNameMl: groomNameMl.trim() || null,
          groomTitleEn: groomTitleEn.trim() || null,
          groomTitleMl: groomTitleMl.trim() || null,
          groomBioEn: groomBioEn.trim() || null,
          groomBioMl: groomBioMl.trim() || null,
          brideNameEn: brideNameEn.trim(),
          brideNameMl: brideNameMl.trim() || null,
          brideTitleEn: brideTitleEn.trim() || null,
          brideTitleMl: brideTitleMl.trim() || null,
          brideBioEn: brideBioEn.trim() || null,
          brideBioMl: brideBioMl.trim() || null,
          storyEn: storyEn.trim() || null,
          storyMl: storyMl.trim() || null,
        },
        familyMembers: validFamilyMembers,
        venues: formattedVenues,
        events: formattedEvents,
        designSettings: designSettingsPayload,
      };

      const res = await api.createInvitation(payload);
      if (!res.success || !res.data?.invitation) {
        setFormError(res.message || 'Creation failed');
        return;
      }

      const created = res.data.invitation;

      if (publishImmediately) {
        await api.updateOverview(created.id, {
          titleEn: titleEn.trim(),
          titleMl: titleMl.trim() || null,
          slug: created.slug,
          weddingDate: weddingDate ? new Date(weddingDate).toISOString() : null,
          isPublished: true,
          designSettings: designSettingsPayload,
        });
      }

      localStorage.removeItem(WIZARD_DRAFT_KEY);
      localStorage.removeItem(PENDING_TEMPLATE_KEY);
      setCreatedInvitation({
        id: created.id,
        slug: created.slug,
        isPublished: publishImmediately,
      });
    } catch (err: any) {
      setFormError(err.message || 'Failed to create wedding invitation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedPreviewDate = weddingDate
    ? new Date(weddingDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : undefined;

  const previewOverrides = {
    titleEn: titleEn.trim() || undefined,
    titleMl: titleMl.trim() || undefined,
    groomNameEn: groomNameEn.trim() || undefined,
    groomNameMl: groomNameMl.trim() || undefined,
    brideNameEn: brideNameEn.trim() || undefined,
    brideNameMl: brideNameMl.trim() || undefined,
    dateDisplay: formattedPreviewDate,
    venueName: venues[0]?.nameEn?.trim() || undefined,
    city: venues[0]?.district?.trim()
      ? `${venues[0].district}, ${venues[0].state || 'Kerala'}`
      : undefined,
    storySnippet: storyEn.trim() || undefined,
    accentColor,
    fontPairing,
    events: events
      .filter((ev) => ev.titleEn.trim())
      .map((ev) => ({
        title: ev.titleEn.trim(),
        time: `${ev.date || weddingDate || 'Wedding Day'} · ${ev.startTime || '10:30'}`,
        venue: venues[ev.venueIndex]?.nameEn?.trim() || venues[0]?.nameEn?.trim() || 'Main Venue',
        dressCode: ev.dressCodeEn.trim() || undefined,
      })),
  };

  const handleCancelWizard = () => {
    localStorage.removeItem(WIZARD_DRAFT_KEY);
    onCancel();
  };

  const publicUrl = createdInvitation
    ? `${window.location.origin}/invitation/${createdInvitation.slug}`
    : '';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Wizard Header */}
      <div className="mb-8 border-b border-sand-border pb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-forest font-semibold block mb-1">
              5-Step Creation Pipeline
            </span>
            <h1 className="text-3xl font-serif text-charcoal">
              Compose Your Wedding Invitation
            </h1>
          </div>
          {!createdInvitation && (
            <button
              type="button"
              onClick={handleCancelWizard}
              className="text-xs text-charcoal-muted hover:text-forest transition-colors uppercase tracking-wider font-medium"
            >
              Exit to Dashboard
            </button>
          )}
        </div>

        {/* 5-Step Progress Indicator */}
        {!createdInvitation && (
          <div className="mt-6 grid grid-cols-5 gap-2">
            {STEP_DEFINITIONS.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              const canJump = step.number < currentStep;
              return (
                <button
                  key={step.number}
                  type="button"
                  disabled={!canJump && !isActive}
                  onClick={() => {
                    if (canJump) {
                      setFormError(null);
                      setCurrentStep(step.number);
                    }
                  }}
                  className={`text-left p-2.5 sm:p-3 rounded-sm border transition-all ${
                    isActive
                      ? 'bg-forest text-ivory border-forest shadow-sm'
                      : isCompleted
                      ? 'bg-sand/40 text-forest border-forest/40 hover:bg-sand/60 cursor-pointer'
                      : 'bg-ivory-surface text-charcoal-muted border-sand-border opacity-70 cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase">
                      Step {step.number}
                    </span>
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Icon className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <span className="text-[11px] font-serif font-semibold block truncate">
                    <span className="hidden sm:inline">{step.title}</span>
                    <span className="sm:hidden">{step.short}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Global Step Error */}
      {formError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-sm flex items-start space-x-2.5 text-red-800 text-xs">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      {/* POST-CREATION SUCCESS VIEW (STEP 5 COMPLETE) */}
      {createdInvitation ? (
        <div className="bg-ivory-surface border border-sand-border rounded-sm p-8 sm:p-12 text-center space-y-6 shadow-sm animate-fadeIn max-w-2xl mx-auto">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700">
            <Check className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-forest font-semibold">
              {createdInvitation.isPublished ? 'Live & Published' : 'Saved as Draft'}
            </span>
            <h2 className="text-3xl font-serif text-forest font-bold">
              {createdInvitation.isPublished
                ? 'Your Invitation Is Live!'
                : 'Invitation Created Successfully'}
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted max-w-md mx-auto leading-relaxed">
              Your selected <strong>{activeTemplate.name}</strong> template and wedding details have been saved. You can share the link below or open the studio editor to upload gallery photos, manage guests, and configure UPI gifts.
            </p>
          </div>

          <div className="p-3.5 bg-ivory border border-sand-border rounded-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="font-mono text-xs text-forest truncate w-full text-left">
              {publicUrl}
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(publicUrl);
                setLinkCopied(true);
                setTimeout(() => setLinkCopied(false), 2500);
              }}
              className="px-4 py-2 bg-sand/40 hover:bg-sand text-forest text-xs uppercase tracking-wider font-semibold rounded-sm flex items-center space-x-1.5 flex-shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{linkCopied ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {createdInvitation.isPublished && onViewPublic && (
              <button
                type="button"
                onClick={() => onViewPublic(createdInvitation.slug)}
                className="w-full sm:w-auto px-6 py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light flex items-center justify-center space-x-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Public Invitation</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onSuccess(createdInvitation.id)}
              className="w-full sm:w-auto px-6 py-3 bg-ivory border border-forest text-forest text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-sand/30 flex items-center justify-center space-x-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>Open Studio Editor (Photos, Guests, Gifts)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-ivory-surface border border-sand-border rounded-sm p-5 sm:p-8 shadow-sm space-y-8">
          {/* ============================================================== */}
          {/* STEP 1: CHOOSE TEMPLATE */}
          {/* ============================================================== */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-border pb-4">
                <div>
                  <h2 className="text-2xl font-serif text-forest">
                    Step 1: Choose Your Template
                  </h2>
                  <p className="text-xs text-charcoal-muted mt-1">
                    Select a layout that matches your celebration style. You can preview or switch templates anytime without losing your wedding details.
                  </p>
                </div>
                <span className="text-xs font-mono bg-sand/40 px-3 py-1 rounded border border-sand-border text-forest">
                  Active: <strong>{activeTemplate.name}</strong>
                </span>
              </div>

              <TemplateGallery
                selectedTemplateId={selectedTemplateId}
                onSelectTemplate={handleSelectTemplate}
                actionLabel="Use This Template"
              />
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 2: CUSTOMIZE DESIGN */}
          {/* ============================================================== */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-border pb-4">
                <div>
                  <h2 className="text-2xl font-serif text-forest">
                    Step 2: Customize Design
                  </h2>
                  <p className="text-xs text-charcoal-muted mt-1">
                    Tailor typography, accent color, and ambient music for <strong>{activeTemplate.name}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs text-forest underline font-medium"
                >
                  Change Template
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Design Controls */}
                <div className="lg:col-span-6 space-y-6">
                  {/* Font Pairing */}
                  <div className="space-y-2.5">
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold">
                      Typography Pairing
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setFontPairing('cormorant-lato')}
                        className={`p-3.5 text-left rounded-sm border transition-all ${
                          fontPairing === 'cormorant-lato'
                            ? 'border-forest bg-sand/30 shadow-xs'
                            : 'border-sand-border bg-ivory hover:border-forest/40'
                        }`}
                      >
                        <span className="font-serif text-base text-forest block font-semibold">
                          Cormorant &amp; Lato
                        </span>
                        <span className="text-[11px] text-charcoal-muted">
                          Classic Swiss editorial grace
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFontPairing('playfair-jakarta')}
                        className={`p-3.5 text-left rounded-sm border transition-all ${
                          fontPairing === 'playfair-jakarta'
                            ? 'border-forest bg-sand/30 shadow-xs'
                            : 'border-sand-border bg-ivory hover:border-forest/40'
                        }`}
                      >
                        <span className="font-serif text-base text-forest block font-semibold">
                          Playfair &amp; Jakarta
                        </span>
                        <span className="text-[11px] text-charcoal-muted">
                          Modern high-contrast serif
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Accent Color */}
                  <div className="space-y-2.5">
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold">
                      Accent Color
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {[
                        { label: 'Forest', hex: '#183D32' },
                        { label: 'Kasavu Gold', hex: '#B68D40' },
                        { label: 'Royal Gold', hex: '#C59B38' },
                        { label: 'Temple Maroon', hex: '#5C2018' },
                        { label: 'Champagne', hex: '#D4AF37' },
                      ].map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => setAccentColor(swatch.hex)}
                          className={`px-3 py-1.5 rounded-full border text-xs flex items-center space-x-1.5 transition-all ${
                            accentColor.toLowerCase() === swatch.hex.toLowerCase()
                              ? 'border-forest bg-sand/40 font-semibold text-forest'
                              : 'border-sand-border bg-ivory text-charcoal-muted'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span>{swatch.label}</span>
                        </button>
                      ))}
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        title="Custom accent color"
                        className="w-8 h-8 rounded cursor-pointer border border-sand-border bg-ivory"
                      />
                    </div>
                  </div>

                  {/* Cover Style */}
                  <div className="space-y-2.5">
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold">
                      Cover Framing Style
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { id: 'framed', label: 'Framed Border' },
                        { id: 'arch', label: 'Heritage Arch' },
                        { id: 'minimal', label: 'Clean Minimal' },
                      ].map((cs) => (
                        <button
                          key={cs.id}
                          type="button"
                          onClick={() => setCoverStyle(cs.id)}
                          className={`py-2 px-3 rounded-sm border text-xs font-medium transition-all ${
                            coverStyle === cs.id
                              ? 'border-forest bg-forest text-ivory'
                              : 'border-sand-border bg-ivory text-charcoal hover:border-forest/40'
                          }`}
                        >
                          {cs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Background Music */}
                  <div className="p-4 bg-ivory border border-sand-border rounded-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Music className="w-4 h-4 text-forest" />
                        <span className="text-xs uppercase tracking-wider font-semibold text-charcoal">
                          Ambient Background Music
                        </span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enableMusic}
                          onChange={(e) => setEnableMusic(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-sand-border rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-ivory after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-forest"></div>
                      </label>
                    </div>
                    {enableMusic && (
                      <input
                        type="url"
                        value={musicUrl}
                        onChange={(e) => setMusicUrl(e.target.value)}
                        placeholder="https://example.com/wedding-instrumental.mp3"
                        className="w-full px-3 py-2 bg-ivory-surface border border-sand-border rounded-sm text-xs text-charcoal focus:outline-none focus:border-forest"
                      />
                    )}
                  </div>
                </div>

                {/* Live Design Preview */}
                <div className="lg:col-span-6 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-charcoal-muted block">
                    Live Design Preview
                  </span>
                  <div className="border-2 border-sand-border rounded-sm overflow-hidden shadow-md">
                    <TemplatePreviewRenderer
                      template={activeTemplate}
                      mode="full"
                      overrideData={previewOverrides}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 3: ADD WEDDING DETAILS (BILINGUAL + FAMILY + EVENTS + VENUES) */}
          {/* ============================================================== */}
          {currentStep === 3 && (
            <div className="space-y-8">
              <div className="border-b border-sand-border pb-4">
                <h2 className="text-2xl font-serif text-forest">
                  Step 3: Add Wedding Details
                </h2>
                <p className="text-xs text-charcoal-muted mt-1">
                  Enter your bilingual English and Malayalam wedding details. Everything is preserved automatically between steps.
                </p>
              </div>

              {/* 3A. Basic Info & Public Slug */}
              <div className="p-5 bg-ivory border border-sand-border rounded-sm space-y-5">
                <h3 className="font-serif text-lg font-bold text-forest flex items-center space-x-2 border-b border-sand-border/60 pb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>1. Invitation Title, Couple Names &amp; Public Link</span>
                </h3>

                <BilingualInput
                  label="Wedding Invitation Title"
                  required
                  englishValue={titleEn}
                  malayalamValue={titleMl}
                  onEnglishChange={setTitleEn}
                  onMalayalamChange={setTitleMl}
                  englishPlaceholder="e.g. Wedding of Rahul & Ananya"
                  malayalamPlaceholder="ഉദാ. രാഹുലിന്റെയും അനന്യയുടെയും വിവാഹ ക്ഷണം"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <BilingualInput
                    label="Groom's Full Name"
                    required
                    englishValue={groomNameEn}
                    malayalamValue={groomNameMl}
                    onEnglishChange={setGroomNameEn}
                    onMalayalamChange={setGroomNameMl}
                    englishPlaceholder="e.g. Rahul Menon"
                    malayalamPlaceholder="ഉദാ. രാഹുൽ മേനോൻ"
                  />

                  <BilingualInput
                    label="Bride's Full Name"
                    required
                    englishValue={brideNameEn}
                    malayalamValue={brideNameMl}
                    onEnglishChange={setBrideNameEn}
                    onMalayalamChange={setBrideNameMl}
                    englishPlaceholder="e.g. Ananya Nair"
                    malayalamPlaceholder="ഉദാ. അനന്യ നായർ"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1.5">
                      Primary Wedding Date
                    </label>
                    <input
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-ivory-surface border border-sand-border rounded-sm text-sm text-charcoal focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-charcoal font-semibold mb-1.5">
                      Public Invitation URL Slug *
                    </label>
                    <div className="flex items-center">
                      <span className="px-3 py-2.5 bg-sand/50 border border-r-0 border-sand-border text-xs text-charcoal-muted rounded-l-sm font-mono">
                        /invitation/
                      </span>
                      <input
                        type="text"
                        required
                        value={slug}
                        onChange={(e) => {
                          setIsSlugUserModified(true);
                          setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                        }}
                        placeholder="rahul-and-ananya"
                        className="flex-1 px-3 py-2.5 bg-ivory-surface border border-sand-border rounded-r-sm text-sm font-mono text-charcoal focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div className="mt-1 text-xs min-h-[18px]">
                      {slugChecking && <span className="text-charcoal-muted">Checking availability...</span>}
                      {!slugChecking && slugAvailable === true && (
                        <span className="text-emerald-700 font-medium">✓ Available</span>
                      )}
                      {!slugChecking && slugAvailable === false && (
                        <span className="text-red-700">{slugError || 'Slug unavailable'}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 3B. Couple Story & Bios */}
              <div className="p-5 bg-ivory border border-sand-border rounded-sm space-y-5">
                <h3 className="font-serif text-lg font-bold text-forest flex items-center space-x-2 border-b border-sand-border/60 pb-2">
                  <Heart className="w-4 h-4" />
                  <span>2. Couple Bios &amp; Story (Optional)</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <BilingualInput
                      label="Groom's Profession / Subtitle"
                      englishValue={groomTitleEn}
                      malayalamValue={groomTitleMl}
                      onEnglishChange={setGroomTitleEn}
                      onMalayalamChange={setGroomTitleMl}
                      englishPlaceholder="e.g. Architect, Kochi"
                      malayalamPlaceholder="ഉദാ. ആർക്കിടെക്റ്റ്, കൊച്ചി"
                    />
                    <BilingualInput
                      label="About the Groom"
                      isTextarea
                      rows={2}
                      englishValue={groomBioEn}
                      malayalamValue={groomBioMl}
                      onEnglishChange={setGroomBioEn}
                      onMalayalamChange={setGroomBioMl}
                    />
                  </div>

                  <div className="space-y-4">
                    <BilingualInput
                      label="Bride's Profession / Subtitle"
                      englishValue={brideTitleEn}
                      malayalamValue={brideTitleMl}
                      onEnglishChange={setBrideTitleEn}
                      onMalayalamChange={setBrideTitleMl}
                      englishPlaceholder="e.g. Classical Dancer & Physician"
                      malayalamPlaceholder="ഉദാ. നർത്തകി & ഡോക്ടർ"
                    />
                    <BilingualInput
                      label="About the Bride"
                      isTextarea
                      rows={2}
                      englishValue={brideBioEn}
                      malayalamValue={brideBioMl}
                      onEnglishChange={setBrideBioEn}
                      onMalayalamChange={setBrideBioMl}
                    />
                  </div>
                </div>

                <BilingualInput
                  label="Our Story / Invitation Message"
                  isTextarea
                  rows={2}
                  englishValue={storyEn}
                  malayalamValue={storyMl}
                  onEnglishChange={setStoryEn}
                  onMalayalamChange={setStoryMl}
                  englishPlaceholder="Share how your journey began..."
                  malayalamPlaceholder="നിങ്ങളുടെ മനോഹരമായ പ്രണയകഥ പങ്കുവെക്കൂ..."
                />
              </div>

              {/* 3C. Family Lineage */}
              <div className="p-5 bg-ivory border border-sand-border rounded-sm space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-sand-border/60 pb-2">
                  <h3 className="font-serif text-lg font-bold text-forest flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>3. Family Lineage</span>
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addFamilyMember('GROOM')}
                      className="px-3 py-1 bg-sand/40 hover:bg-sand text-forest text-xs font-medium rounded-sm border border-sand-border inline-flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Groom Family</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addFamilyMember('BRIDE')}
                      className="px-3 py-1 bg-sand/40 hover:bg-sand text-forest text-xs font-medium rounded-sm border border-sand-border inline-flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Bride Family</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {familyMembers.map((fam) => (
                    <div
                      key={fam.id}
                      className="p-4 bg-ivory-surface border border-sand-border rounded-sm space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <select
                          value={fam.side}
                          onChange={(e) =>
                            updateFamilyMember(fam.id, 'side', e.target.value as FamilySide)
                          }
                          className="text-xs bg-sand/30 border border-sand-border rounded px-2 py-1 text-charcoal"
                        >
                          <option value="GROOM">Groom's Side (വരന്റെ കുടുംബം)</option>
                          <option value="BRIDE">Bride's Side (വധുവിന്റെ കുടുംബം)</option>
                          <option value="BOTH">Both / Elders</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeFamilyMember(fam.id)}
                          className="text-charcoal-muted hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <BilingualInput
                          label="Name"
                          englishValue={fam.nameEn}
                          malayalamValue={fam.nameMl}
                          onEnglishChange={(val) => updateFamilyMember(fam.id, 'nameEn', val)}
                          onMalayalamChange={(val) => updateFamilyMember(fam.id, 'nameMl', val)}
                          englishPlaceholder="e.g. Sri Madhavan Nair"
                        />
                        <BilingualInput
                          label="Relationship"
                          englishValue={fam.relationEn}
                          malayalamValue={fam.relationMl}
                          onEnglishChange={(val) => updateFamilyMember(fam.id, 'relationEn', val)}
                          onMalayalamChange={(val) => updateFamilyMember(fam.id, 'relationMl', val)}
                          englishPlaceholder="e.g. Father of the Groom"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3D. Events */}
              <div className="p-5 bg-ivory border border-sand-border rounded-sm space-y-4">
                <div className="flex justify-between items-center border-b border-sand-border/60 pb-2">
                  <h3 className="font-serif text-lg font-bold text-forest flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>4. Wedding Events Schedule</span>
                  </h3>
                  <button
                    type="button"
                    onClick={addEvent}
                    className="px-3 py-1 bg-forest text-ivory text-xs font-medium rounded-sm hover:bg-forest-light inline-flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Event</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {events.map((ev, index) => (
                    <div
                      key={ev.id}
                      className="p-4 bg-ivory-surface border border-sand-border rounded-sm space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-serif font-bold text-forest">
                          Event #{index + 1}
                        </span>
                        {events.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeEvent(ev.id)}
                            className="text-charcoal-muted hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <BilingualInput
                        label="Event Name"
                        required
                        englishValue={ev.titleEn}
                        malayalamValue={ev.titleMl}
                        onEnglishChange={(val) => updateEvent(ev.id, 'titleEn', val)}
                        onMalayalamChange={(val) => updateEvent(ev.id, 'titleMl', val)}
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-charcoal mb-1">
                            Date
                          </label>
                          <input
                            type="date"
                            value={ev.date || weddingDate}
                            onChange={(e) => updateEvent(ev.id, 'date', e.target.value)}
                            className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-charcoal mb-1">
                            Start Time
                          </label>
                          <input
                            type="time"
                            value={ev.startTime}
                            onChange={(e) => updateEvent(ev.id, 'startTime', e.target.value)}
                            className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs uppercase tracking-wider text-charcoal mb-1">
                            End Time
                          </label>
                          <input
                            type="time"
                            value={ev.endTime}
                            onChange={(e) => updateEvent(ev.id, 'endTime', e.target.value)}
                            className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3E. Venues */}
              <div className="p-5 bg-ivory border border-sand-border rounded-sm space-y-4">
                <div className="flex justify-between items-center border-b border-sand-border/60 pb-2">
                  <h3 className="font-serif text-lg font-bold text-forest flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span>5. Venue &amp; Google Maps Directions</span>
                  </h3>
                  <button
                    type="button"
                    onClick={addVenue}
                    className="px-3 py-1 bg-forest text-ivory text-xs font-medium rounded-sm hover:bg-forest-light inline-flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Venue</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {venues.map((venue, index) => (
                    <div
                      key={venue.tempId}
                      className="p-4 bg-ivory-surface border border-sand-border rounded-sm space-y-3"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-serif font-bold text-forest">
                          Venue #{index + 1}
                        </span>
                        {venues.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeVenue(venue.tempId)}
                            className="text-charcoal-muted hover:text-red-700 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <BilingualInput
                        label="Venue / Auditorium Name"
                        required
                        englishValue={venue.nameEn}
                        malayalamValue={venue.nameMl}
                        onEnglishChange={(val) => updateVenue(venue.tempId, 'nameEn', val)}
                        onMalayalamChange={(val) => updateVenue(venue.tempId, 'nameMl', val)}
                        englishPlaceholder="e.g. St. George Auditorium"
                      />

                      <BilingualInput
                        label="Street Address"
                        required
                        englishValue={venue.addressEn}
                        malayalamValue={venue.addressMl}
                        onEnglishChange={(val) => updateVenue(venue.tempId, 'addressEn', val)}
                        onMalayalamChange={(val) => updateVenue(venue.tempId, 'addressMl', val)}
                        englishPlaceholder="e.g. Main Road, Edappally"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={venue.district}
                          onChange={(e) => updateVenue(venue.tempId, 'district', e.target.value)}
                          placeholder="District (e.g. Ernakulam)"
                          className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs"
                        />
                        <input
                          type="text"
                          value={venue.state}
                          onChange={(e) => updateVenue(venue.tempId, 'state', e.target.value)}
                          placeholder="State (Kerala)"
                          className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs"
                        />
                        <input
                          type="url"
                          value={venue.googleMapsUrl}
                          onChange={(e) => updateVenue(venue.tempId, 'googleMapsUrl', e.target.value)}
                          placeholder="Google Maps URL (optional)"
                          className="w-full px-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 4: PREVIEW INVITATION */}
          {/* ============================================================== */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-border pb-4">
                <div>
                  <h2 className="text-2xl font-serif text-forest">
                    Step 4: Preview Your Invitation
                  </h2>
                  <p className="text-xs text-charcoal-muted mt-1">
                    Previewing <strong>{activeTemplate.name}</strong> with your entered wedding details.
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="inline-flex rounded-sm border border-sand-border bg-ivory p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      className={`px-3 py-1.5 text-xs rounded-sm flex items-center space-x-1 ${
                        previewDevice === 'desktop'
                          ? 'bg-forest text-ivory'
                          : 'text-charcoal-muted hover:text-charcoal'
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      className={`px-3 py-1.5 text-xs rounded-sm flex items-center space-x-1 ${
                        previewDevice === 'mobile'
                          ? 'bg-forest text-ivory'
                          : 'text-charcoal-muted hover:text-charcoal'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="px-3 py-1.5 text-xs border border-sand-border rounded-sm bg-ivory hover:bg-sand/30 text-forest font-medium"
                  >
                    Edit Details
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-8 bg-sand/20 border border-sand-border rounded-sm flex justify-center">
                <div
                  className={`transition-all duration-300 shadow-2xl border border-sand-border rounded-sm overflow-hidden bg-white ${
                    previewDevice === 'mobile' ? 'w-full max-w-[375px]' : 'w-full max-w-3xl'
                  }`}
                >
                  <TemplatePreviewRenderer
                    template={activeTemplate}
                    mode="full"
                    device={previewDevice}
                    overrideData={previewOverrides}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* STEP 5: PUBLISH & SHARE */}
          {/* ============================================================== */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="border-b border-sand-border pb-4">
                <h2 className="text-2xl font-serif text-forest">
                  Step 5: Publish &amp; Share
                </h2>
                <p className="text-xs text-charcoal-muted mt-1">
                  Review your final summary below, then publish immediately or save as a draft to add gallery photos and gift settings first.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-ivory border border-sand-border rounded-sm space-y-2">
                  <div className="flex justify-between items-center border-b border-sand-border/60 pb-1.5">
                    <span className="font-serif font-bold text-forest text-sm">Template &amp; Design</span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="text-forest underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p>
                    <span className="text-charcoal-muted">Template:</span>{' '}
                    <strong>{activeTemplate.name}</strong>
                  </p>
                  <p>
                    <span className="text-charcoal-muted">Typography:</span>{' '}
                    {fontPairing === 'playfair-jakarta'
                      ? 'Playfair Display & Jakarta'
                      : 'Cormorant Garamond & Lato'}
                  </p>
                  <p className="flex items-center space-x-2">
                    <span className="text-charcoal-muted">Accent:</span>
                    <span
                      className="inline-block w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: accentColor }}
                    />
                    <span className="font-mono">{accentColor}</span>
                  </p>
                </div>

                <div className="p-4 bg-ivory border border-sand-border rounded-sm space-y-2">
                  <div className="flex justify-between items-center border-b border-sand-border/60 pb-1.5">
                    <span className="font-serif font-bold text-forest text-sm">Wedding Details</span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="text-forest underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p>
                    <span className="text-charcoal-muted">Title:</span>{' '}
                    <strong>{titleEn}</strong>
                  </p>
                  <p>
                    <span className="text-charcoal-muted">Couple:</span>{' '}
                    {groomNameEn} &amp; {brideNameEn}
                  </p>
                  <p>
                    <span className="text-charcoal-muted">Public URL:</span>{' '}
                    <span className="font-mono text-forest">/invitation/{slug}</span>
                  </p>
                  <p>
                    <span className="text-charcoal-muted">Events &amp; Venues:</span>{' '}
                    {events.length} event(s), {venues.length} venue(s)
                  </p>
                </div>
              </div>

              <div className="p-6 bg-sand/20 border border-sand-border rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-charcoal-muted">
                  <p className="font-semibold text-forest">Ready to go live?</p>
                  <p>You can edit details, upload photos, or unpublish anytime from your Studio Editor.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleCreateInvitation(false)}
                    className="px-5 py-3 bg-ivory border border-sand-border text-charcoal text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-sand/40 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Saving...' : 'Save as Draft'}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleCreateInvitation(true)}
                    className="px-7 py-3 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light shadow-md flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{isSubmitting ? 'Publishing...' : 'Publish & Share Now'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Footer Navigation */}
          <div className="flex justify-between items-center pt-6 border-t border-sand-border">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-ivory border border-sand-border text-xs uppercase tracking-wider font-semibold text-charcoal rounded-sm hover:bg-sand/30 transition-colors flex items-center space-x-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCancelWizard}
                className="px-5 py-2.5 bg-ivory border border-sand-border text-xs uppercase tracking-wider font-semibold text-charcoal-muted hover:text-charcoal rounded-sm transition-colors"
              >
                Cancel
              </button>
            )}

            {currentStep < TOTAL_STEPS && (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all flex items-center space-x-1.5 border border-forest-dark shadow-sm"
              >
                <span>
                  {currentStep === 3
                    ? 'Preview Invitation'
                    : currentStep === 4
                    ? 'Continue to Publish'
                    : 'Continue'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
