import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Music,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  CreateInvitationPayload,
  FamilyMember,
  InvitationSectionKey,
  PublicMediaItem,
  SectionVisibilityMap,
  WeddingEvent,
  WeddingInvitation,
  WeddingSponsor,
  WeddingVenue,
} from '../../types';
import {
  WEDDING_TEMPLATES,
  InvitationTemplateConfig,
  getTemplateById,
} from '../../data/templates';
import {
  DEFAULT_SECTION_ORDER,
  isSectionVisible,
  normalizeSectionOrder,
} from '../../data/sectionConfig';
import { TemplateGallery } from '../Templates/TemplateGallery';
import { GalleryManagement } from '../GalleryManagement/GalleryManagement';
import { GiftManagement } from '../GiftManagement/GiftManagement';
import { SponsorManagement } from '../SponsorManagement/SponsorManagement';
import { GuestManagement } from '../GuestManagement/GuestManagement';
import { InvitationLivePreview } from '../WeddingEditor/InvitationLivePreview';
import { ErrorBoundary } from '../ErrorBoundary';
import { StudioTopNav } from './StudioTopNav';
import { StudioSidebar } from './StudioSidebar';
import { TemplateSwitchModal } from './TemplateSwitchModal';
import { PublishModal } from './PublishModal';
import { CoupleFamilySection } from './CoupleFamilySection';
import { EventsVenuesSection } from './EventsVenuesSection';
import { DesignLayoutSection } from './DesignLayoutSection';
import {
  SaveStatus,
  StudioChecklistItem,
  StudioSectionId,
} from './studioTypes';

interface WeddingStudioProps {
  invitationId: string | null;
  initialTemplateId?: string | null;
  onInvitationCreated: (newInvitationId: string) => void;
  onBackToDashboard: () => void;
  onViewPublic?: (slug: string) => void;
  onLogout: () => void;
}

const PENDING_TEMPLATE_KEY = 'pending_template_id';

export const WeddingStudio: React.FC<WeddingStudioProps> = ({
  invitationId,
  initialTemplateId,
  onInvitationCreated,
  onBackToDashboard,
  onViewPublic,
  onLogout,
}) => {
  const { user } = useAuth();

  const resolvedInitialTemplate = getTemplateById(
    initialTemplateId || localStorage.getItem(PENDING_TEMPLATE_KEY) || WEDDING_TEMPLATES[0].id
  );

  const [currentInvitationId, setCurrentInvitationId] = useState<string | null>(invitationId);
  const [activeSection, setActiveSection] = useState<StudioSectionId>(
    invitationId
      ? 'couple-family'
      : initialTemplateId || localStorage.getItem(PENDING_TEMPLATE_KEY)
      ? 'couple-family'
      : 'templates'
  );
  const [showSplitPreview, setShowSplitPreview] = useState<boolean>(true);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(Boolean(invitationId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Core Invitation State
  const [titleEn, setTitleEn] = useState<string>('Our Wedding');
  const [titleMl, setTitleMl] = useState<string>('');
  const [slug, setSlug] = useState<string>(() => `wedding-${Date.now().toString().slice(-6)}`);
  const [weddingDate, setWeddingDate] = useState<string>('');
  const [descriptionEn, setDescriptionEn] = useState<string>('');
  const [descriptionMl, setDescriptionMl] = useState<string>('');
  const [isPublished, setIsPublished] = useState<boolean>(false);

  // Couple State
  const [groomNameEn, setGroomNameEn] = useState<string>('');
  const [groomNameMl, setGroomNameMl] = useState<string>('');
  const [groomTitleEn, setGroomTitleEn] = useState<string>('');
  const [groomTitleMl, setGroomTitleMl] = useState<string>('');
  const [groomBioEn, setGroomBioEn] = useState<string>('');
  const [groomBioMl, setGroomBioMl] = useState<string>('');
  const [groomPhotoUrl, setGroomPhotoUrl] = useState<string>('');

  const [brideNameEn, setBrideNameEn] = useState<string>('');
  const [brideNameMl, setBrideNameMl] = useState<string>('');
  const [brideTitleEn, setBrideTitleEn] = useState<string>('');
  const [brideTitleMl, setBrideTitleMl] = useState<string>('');
  const [brideBioEn, setBrideBioEn] = useState<string>('');
  const [brideBioMl, setBrideBioMl] = useState<string>('');
  const [bridePhotoUrl, setBridePhotoUrl] = useState<string>('');
  const [couplePhotoUrl, setCouplePhotoUrl] = useState<string>('');
  const [storyEn, setStoryEn] = useState<string>('');
  const [storyMl, setStoryMl] = useState<string>('');

  // Collections
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [venues, setVenues] = useState<WeddingVenue[]>([]);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [previewMedia, setPreviewMedia] = useState<PublicMediaItem[]>([]);
  const [previewSponsors, setPreviewSponsors] = useState<WeddingSponsor[]>([]);
  const [enableGifts, setEnableGifts] = useState<boolean>(false);
  const [giftHeadingEn, setGiftHeadingEn] = useState<string>('A Gift From the Heart');

  // Design & Layout State
  const [theme, setTheme] = useState<string>(resolvedInitialTemplate.id);
  const [fontPairing, setFontPairing] = useState<string>(resolvedInitialTemplate.fontPairing);
  const [accentColor, setAccentColor] = useState<string>(resolvedInitialTemplate.palette.accent);
  const [coverStyle, setCoverStyle] = useState<string>('template-default');
  const [enableAnimations, setEnableAnimations] = useState<boolean>(true);
  const [enableMusic, setEnableMusic] = useState<boolean>(false);
  const [musicUrl, setMusicUrl] = useState<string>('');
  const [sectionVisibility, setSectionVisibility] = useState<SectionVisibilityMap>({});
  const [sectionOrder, setSectionOrder] = useState<InvitationSectionKey[]>(
    normalizeSectionOrder(resolvedInitialTemplate.defaultSectionOrder)
  );

  // Modals
  const [pendingSwitchTemplate, setPendingSwitchTemplate] =
    useState<InvitationTemplateConfig | null>(null);
  const [publishModalOpen, setPublishModalOpen] = useState<boolean>(false);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  const activeTemplate = useMemo(() => getTemplateById(theme), [theme]);

  const markDirty = () => {
    setSaveStatus((prev) => (prev === 'saving' ? prev : 'unsaved'));
  };

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const refreshPreviewExtras = async (id: string) => {
    const [mediaRes, sponsorRes] = await Promise.all([
      api.getOwnerMedia(id).catch(() => null),
      api.getSponsors(id).catch(() => null),
    ]);
    if (mediaRes?.success && mediaRes.data?.media) {
      setPreviewMedia(mediaRes.data.media);
    }
    if (sponsorRes?.success && sponsorRes.data?.sponsors) {
      setPreviewSponsors(sponsorRes.data.sponsors);
    }
  };

  const hydrateFromInvitation = (inv: WeddingInvitation) => {
    setTitleEn(inv.titleEn || '');
    setTitleMl(inv.titleMl || '');
    setSlug(inv.slug || '');
    setWeddingDate(inv.weddingDate ? new Date(inv.weddingDate).toISOString().split('T')[0] : '');
    setDescriptionEn(inv.descriptionEn || '');
    setDescriptionMl(inv.descriptionMl || '');
    setIsPublished(Boolean(inv.isPublished));
    setEnableGifts(Boolean((inv as any).enableGifts));
    setGiftHeadingEn((inv as any).giftHeadingEn || 'A Gift From the Heart');

    if (inv.coupleDetails) {
      setGroomNameEn(inv.coupleDetails.partner1NameEn || '');
      setGroomNameMl(inv.coupleDetails.partner1NameMl || '');
      setGroomTitleEn(inv.coupleDetails.partner1TitleEn || '');
      setGroomTitleMl(inv.coupleDetails.partner1TitleMl || '');
      setGroomBioEn(inv.coupleDetails.partner1BioEn || '');
      setGroomBioMl(inv.coupleDetails.partner1BioMl || '');
      setGroomPhotoUrl((inv.coupleDetails as any).partner1PhotoUrl || '');

      setBrideNameEn(inv.coupleDetails.partner2NameEn || '');
      setBrideNameMl(inv.coupleDetails.partner2NameMl || '');
      setBrideTitleEn(inv.coupleDetails.partner2TitleEn || '');
      setBrideTitleMl(inv.coupleDetails.partner2TitleMl || '');
      setBrideBioEn(inv.coupleDetails.partner2BioEn || '');
      setBrideBioMl(inv.coupleDetails.partner2BioMl || '');
      setBridePhotoUrl((inv.coupleDetails as any).partner2PhotoUrl || '');
      setCouplePhotoUrl((inv.coupleDetails as any).couplePhotoUrl || '');
      setStoryEn(inv.coupleDetails.storyEn || '');
      setStoryMl(inv.coupleDetails.storyMl || '');
    }

    setFamilyMembers(inv.familyMembers || []);
    setVenues(inv.venues || []);
    setEvents(inv.events || []);

    const ds = inv.designSettings || {};
    const tpl = getTemplateById(ds.theme || 'forest-editorial');
    setTheme(ds.theme || 'forest-editorial');
    setFontPairing(ds.fontPairing || tpl.fontPairing || 'cormorant-lato');
    setAccentColor(ds.accentColor || tpl.palette.accent);
    setCoverStyle(ds.coverStyle || 'template-default');
    setEnableAnimations(ds.enableAnimations !== false);
    setEnableMusic(Boolean(ds.enableMusic));
    setMusicUrl(ds.musicUrl || '');
    setSectionVisibility(ds.sectionVisibility || {});
    setSectionOrder(normalizeSectionOrder(ds.sectionOrder));
    setSaveStatus('saved');
  };

  const loadExistingInvitation = async (id: string) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await api.getInvitationById(id);
      if (res.success && res.data?.invitation) {
        hydrateFromInvitation(res.data.invitation);
        await refreshPreviewExtras(id);
      } else {
        setLoadError((res as any).message || 'Could not load wedding invitation.');
      }
    } catch (err: any) {
      setLoadError(err.message || 'Failed to load wedding invitation.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentInvitationId(invitationId);
    if (invitationId) {
      loadExistingInvitation(invitationId);
    } else {
      setIsLoading(false);
      setLoadError(null);
      setSaveStatus('unsaved');
    }
  }, [invitationId]);

  useEffect(() => {
    if (currentInvitationId && (showSplitPreview || activeSection === 'live-preview')) {
      refreshPreviewExtras(currentInvitationId);
    }
  }, [activeSection, showSplitPreview]);

  const buildDesignSettings = () => ({
    theme,
    fontPairing,
    accentColor,
    coverStyle,
    enableAnimations,
    enableMusic,
    musicUrl: musicUrl.trim() || undefined,
    sectionVisibility,
    sectionOrder,
  });

  // Ensure a draft exists in PostgreSQL before saving sub-resources
  const ensureDraftCreated = async (): Promise<string | null> => {
    if (currentInvitationId) return currentInvitationId;

    const safeTitle = titleEn.trim() || 'Our Wedding';
    const safeGroom = groomNameEn.trim() || 'Groom';
    const safeBride = brideNameEn.trim() || 'Bride';
    const safeSlug = (slug.trim() || `wedding-${Date.now().toString().slice(-6)}`).toLowerCase();

    const payload: CreateInvitationPayload = {
      basic: {
        titleEn: safeTitle,
        titleMl: titleMl.trim() || null,
        slug: safeSlug,
        weddingDate: weddingDate ? new Date(weddingDate).toISOString() : null,
        descriptionEn: descriptionEn.trim() || `Wedding of ${safeGroom} & ${safeBride}`,
        descriptionMl: descriptionMl.trim() || null,
      },
      couple: {
        groomNameEn: safeGroom,
        groomNameMl: groomNameMl.trim() || null,
        groomTitleEn: groomTitleEn.trim() || null,
        groomTitleMl: groomTitleMl.trim() || null,
        groomBioEn: groomBioEn.trim() || null,
        groomBioMl: groomBioMl.trim() || null,
        brideNameEn: safeBride,
        brideNameMl: brideNameMl.trim() || null,
        brideTitleEn: brideTitleEn.trim() || null,
        brideTitleMl: brideTitleMl.trim() || null,
        brideBioEn: brideBioEn.trim() || null,
        brideBioMl: brideBioMl.trim() || null,
        storyEn: storyEn.trim() || null,
        storyMl: storyMl.trim() || null,
      },
      familyMembers: [],
      venues: [],
      events: [],
      designSettings: buildDesignSettings(),
    };

    const res = await api.createInvitation(payload);
    if (res.success && res.data?.invitation?.id) {
      const newId = res.data.invitation.id;
      localStorage.removeItem(PENDING_TEMPLATE_KEY);
      setCurrentInvitationId(newId);
      setSlug(res.data.invitation.slug || safeSlug);
      onInvitationCreated(newId);
      return newId;
    }
    return null;
  };

  // Save Draft (or sync existing state without forcing publish)
  const handleSaveAll = async (publishTarget?: boolean): Promise<boolean> => {
    setSaveStatus('saving');
    setFeedback(null);
    try {
      const id = await ensureDraftCreated();
      if (!id) {
        setSaveStatus('unsaved');
        showToast('error', 'Failed to initialize invitation draft.');
        return false;
      }

      const nextPublished = publishTarget !== undefined ? publishTarget : isPublished;

      await api.updateOverview(id, {
        titleEn: titleEn.trim() || 'Our Wedding',
        titleMl: titleMl.trim() || null,
        slug: slug.trim().toLowerCase(),
        weddingDate: weddingDate ? new Date(weddingDate).toISOString() : null,
        descriptionEn: descriptionEn.trim() || null,
        descriptionMl: descriptionMl.trim() || null,
        isPublished: nextPublished,
        designSettings: buildDesignSettings(),
      });

      await api.updateCouple(id, {
        partner1NameEn: groomNameEn.trim() || 'Groom',
        partner1NameMl: groomNameMl.trim() || null,
        partner1TitleEn: groomTitleEn.trim() || null,
        partner1TitleMl: groomTitleMl.trim() || null,
        partner1BioEn: groomBioEn.trim() || null,
        partner1BioMl: groomBioMl.trim() || null,
        partner1PhotoUrl: groomPhotoUrl.trim() || null,
        partner2NameEn: brideNameEn.trim() || 'Bride',
        partner2NameMl: brideNameMl.trim() || null,
        partner2TitleEn: brideTitleEn.trim() || null,
        partner2TitleMl: brideTitleMl.trim() || null,
        partner2BioEn: brideBioEn.trim() || null,
        partner2BioMl: brideBioMl.trim() || null,
        partner2PhotoUrl: bridePhotoUrl.trim() || null,
        couplePhotoUrl: couplePhotoUrl.trim() || null,
        storyEn: storyEn.trim() || null,
        storyMl: storyMl.trim() || null,
      } as any);

      if (publishTarget !== undefined) {
        setIsPublished(nextPublished);
      }

      setSaveStatus('saved');
      showToast(
        'success',
        publishTarget
          ? 'Invitation published! Your public wedding website is live.'
          : 'Draft saved safely.'
      );
      return true;
    } catch (err: any) {
      setSaveStatus('unsaved');
      showToast('error', err.message || 'Failed to save changes.');
      return false;
    }
  };

  // Template Switching with safe preservation
  const handleSelectTemplate = (tpl: InvitationTemplateConfig) => {
    if (tpl.id === theme) return;
    const hasCustomDesignOverrides =
      accentColor !== activeTemplate.palette.accent ||
      fontPairing !== activeTemplate.fontPairing ||
      JSON.stringify(sectionOrder) !==
        JSON.stringify(normalizeSectionOrder(activeTemplate.defaultSectionOrder));

    if (hasCustomDesignOverrides) {
      setPendingSwitchTemplate(tpl);
    } else {
      setTheme(tpl.id);
      setFontPairing(tpl.fontPairing);
      setAccentColor(tpl.palette.accent);
      setSectionOrder(normalizeSectionOrder(tpl.defaultSectionOrder));
      markDirty();
      showToast('success', `Switched to ${tpl.name}. All your wedding details are preserved.`);
    }
  };

  // Sub-resource CRUD helpers
  const handleSaveFamilyMember = async (memberData: Partial<FamilyMember>) => {
    setSaveStatus('saving');
    try {
      const id = await ensureDraftCreated();
      if (!id) return;
      if (memberData.id) {
        const res = await api.updateFamilyMember(id, memberData.id, memberData);
        if (res.success && res.data?.member) {
          setFamilyMembers((prev) =>
            prev.map((m) => (m.id === memberData.id ? res.data.member : m))
          );
          showToast('success', 'Family member updated.');
        }
      } else {
        const res = await api.addFamilyMember(id, memberData);
        if (res.success && res.data?.member) {
          setFamilyMembers((prev) => [...prev, res.data.member]);
          showToast('success', 'Family member added.');
        }
      }
      setSaveStatus('saved');
    } catch (err: any) {
      setSaveStatus('unsaved');
      showToast('error', err.message || 'Failed to save family member.');
    }
  };

  const handleDeleteFamilyMember = async (memberId: string) => {
    if (!currentInvitationId) return;
    if (!window.confirm('Remove this family member?')) return;
    try {
      const res = await api.deleteFamilyMember(currentInvitationId, memberId);
      if (res.success) {
        setFamilyMembers((prev) => prev.filter((m) => m.id !== memberId));
        showToast('success', 'Family member removed.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Failed to remove family member.');
    }
  };

  const handleSaveVenue = async (venueData: Partial<WeddingVenue>) => {
    setSaveStatus('saving');
    try {
      const id = await ensureDraftCreated();
      if (!id) return;
      if (venueData.id) {
        const res = await api.updateVenue(id, venueData.id, venueData);
        if (res.success && res.data?.venue) {
          setVenues((prev) => prev.map((v) => (v.id === venueData.id ? res.data.venue : v)));
          showToast('success', 'Venue updated.');
        }
      } else {
        const res = await api.addVenue(id, venueData);
        if (res.success && res.data?.venue) {
          setVenues((prev) => [...prev, res.data.venue]);
          showToast('success', 'Venue added.');
        }
      }
      setSaveStatus('saved');
    } catch (err: any) {
      setSaveStatus('unsaved');
      showToast('error', err.message || 'Failed to save venue.');
    }
  };

  const handleDeleteVenue = async (venueId: string) => {
    if (!currentInvitationId) return;
    if (!window.confirm('Delete this venue?')) return;
    try {
      const res = await api.deleteVenue(currentInvitationId, venueId);
      if (res.success) {
        setVenues((prev) => prev.filter((v) => v.id !== venueId));
        showToast('success', 'Venue deleted.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete venue.');
    }
  };

  const handleSaveEvent = async (eventData: any) => {
    setSaveStatus('saving');
    try {
      const id = await ensureDraftCreated();
      if (!id) return;
      if (eventData.id) {
        const res = await api.updateEvent(id, eventData.id, eventData);
        if (res.success && res.data?.event) {
          setEvents((prev) => prev.map((e) => (e.id === eventData.id ? res.data.event : e)));
          showToast('success', 'Event updated.');
        }
      } else {
        const res = await api.addEvent(id, eventData);
        if (res.success && res.data?.event) {
          setEvents((prev) => [...prev, res.data.event]);
          showToast('success', 'Event added.');
        }
      }
      setSaveStatus('saved');
    } catch (err: any) {
      setSaveStatus('unsaved');
      showToast('error', err.message || 'Failed to save event.');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!currentInvitationId) return;
    if (!window.confirm('Delete this ceremony event?')) return;
    try {
      const res = await api.deleteEvent(currentInvitationId, eventId);
      if (res.success) {
        setEvents((prev) => prev.filter((e) => e.id !== eventId));
        showToast('success', 'Event deleted.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete event.');
    }
  };

  const handleToggleSectionVisibility = (key: InvitationSectionKey) => {
    setSectionVisibility((prev) => ({
      ...prev,
      [key]: !isSectionVisible(prev, key),
    }));
  };

  const handleMoveSectionOrder = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= sectionOrder.length) return;
    const next = [...sectionOrder];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    setSectionOrder(next);
  };

  const publishValidationErrors = useMemo(() => {
    const errs: string[] = [];
    if (!titleEn.trim()) errs.push('Invitation Title (English) is required.');
    if (!slug.trim() || slug.trim().length < 3)
      errs.push('Invitation URL slug must be at least 3 characters.');
    if (!groomNameEn.trim()) errs.push('Groom Name (English) is required.');
    if (!brideNameEn.trim()) errs.push('Bride Name (English) is required.');
    return errs;
  }, [titleEn, slug, groomNameEn, brideNameEn]);

  const checklist: StudioChecklistItem[] = [
    { id: 'tpl', label: 'Choose a wedding template', completed: Boolean(theme), targetSection: 'templates' },
    {
      id: 'couple',
      label: 'Add bride & groom names',
      completed: Boolean(groomNameEn.trim() && brideNameEn.trim()),
      targetSection: 'couple-family',
    },
    {
      id: 'date',
      label: 'Set wedding date & venue',
      completed: Boolean(weddingDate && venues.length > 0),
      targetSection: 'events-venues',
    },
    {
      id: 'events',
      label: 'Add ceremony schedule',
      completed: events.length > 0,
      targetSection: 'events-venues',
    },
    { id: 'pub', label: 'Publish & share invitation', completed: isPublished, targetSection: 'live-preview' },
  ];

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4"
        style={{ backgroundColor: '#FAF9F6', color: '#1C1A17' }}
      >
        <RefreshCw className="w-8 h-8 animate-spin text-[#B89452] mb-3" />
        <p className="font-serif text-lg">Opening Wedding Studio...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: '#FAF9F6', color: '#1C1A17' }}
      >
        <div className="max-w-md w-full bg-white border border-[#E6DFD1] rounded-sm p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h2 className="font-serif text-xl font-semibold">Unable to Open Invitation</h2>
          <p className="text-xs text-[#6B645A]">{loadError}</p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => invitationId && loadExistingInvitation(invitationId)}
              className="px-4 py-2 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-4 py-2 border border-[#E6DFD1] text-xs uppercase tracking-wider font-semibold rounded-sm"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderPreviewWidget = () => (
    <InvitationLivePreview
      titleEn={titleEn}
      titleMl={titleMl}
      weddingDate={weddingDate}
      coupleDetails={{
        partner1NameEn: groomNameEn || 'Groom',
        partner1NameMl: groomNameMl,
        partner1TitleEn: groomTitleEn,
        partner1TitleMl: groomTitleMl,
        partner1BioEn: groomBioEn,
        partner1BioMl: groomBioMl,
        partner1PhotoUrl: groomPhotoUrl || undefined,
        partner2NameEn: brideNameEn || 'Bride',
        partner2NameMl: brideNameMl,
        partner2TitleEn: brideTitleEn,
        partner2TitleMl: brideTitleMl,
        partner2BioEn: brideBioEn,
        partner2BioMl: brideBioMl,
        partner2PhotoUrl: bridePhotoUrl || undefined,
        couplePhotoUrl: couplePhotoUrl || undefined,
        storyEn,
        storyMl,
      }}
      familyMembers={familyMembers}
      events={events}
      venues={venues}
      media={previewMedia}
      sponsors={previewSponsors}
      enableGifts={enableGifts}
      giftHeadingEn={giftHeadingEn}
      theme={theme}
      fontPairing={fontPairing}
      accentColor={accentColor}
      sectionVisibility={sectionVisibility}
      sectionOrder={sectionOrder}
    />
  );

  const renderNeedsDraftPrompt = (featureLabel: string) => (
    <div className="p-8 bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm text-center space-y-4">
      <Sparkles className="w-8 h-8 text-[#B89452] mx-auto" />
      <div className="space-y-1">
        <h3 className="font-serif text-lg font-semibold text-[#1C1A17]">
          Save Your Draft Workspace to Enable {featureLabel}
        </h3>
        <p className="text-xs text-[#6B645A] max-w-md mx-auto">
          Your invitation hasn't been saved to your account yet. Save your draft once to unlock photo uploads, gift settings, sponsors, and guest management.
        </p>
      </div>
      <button
        type="button"
        onClick={() => handleSaveAll()}
        className="px-5 py-2.5 bg-[#B89452] text-white text-xs uppercase tracking-wider font-semibold rounded-sm inline-flex items-center space-x-2"
      >
        <Save className="w-3.5 h-3.5" />
        <span>Initialize Draft Now</span>
      </button>
    </div>
  );

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: '#FAF9F6', color: '#1C1A17' }}
    >
      <StudioTopNav
        title={titleEn}
        coupleSummary={
          groomNameEn && brideNameEn ? `${groomNameEn} & ${brideNameEn}` : 'New Wedding Invitation'
        }
        slug={slug}
        isPublished={isPublished}
        saveStatus={saveStatus}
        showSplitPreview={showSplitPreview}
        userFullName={user?.fullName}
        userEmail={user?.email}
        onTogglePreview={() => {
          if (window.innerWidth < 1280) {
            setMobilePreviewOpen(true);
          } else {
            setShowSplitPreview((p) => !p);
          }
        }}
        onSaveDraft={() => handleSaveAll()}
        onOpenPublish={() => setPublishModalOpen(true)}
        onViewPublic={onViewPublic && slug ? () => onViewPublic(slug) : undefined}
        onBackToDashboard={onBackToDashboard}
        onLogout={onLogout}
      />

      {/* Toast Feedback */}
      {feedback && (
        <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 pt-3">
          <div
            className={`px-4 py-2.5 rounded-sm text-xs flex items-center space-x-2 border ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        </div>
      )}

      {/* Workspace Shell */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 py-5 flex flex-col lg:flex-row gap-6">
        <StudioSidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          checklist={checklist}
          isNewOrDraft={!isPublished}
        />

        {/* Central Editing Workspace + Optional Split Preview */}
        <div className="flex-1 min-w-0 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <main
            className={`bg-white border border-[#E6DFD1] rounded-sm p-5 sm:p-7 shadow-sm ${
              showSplitPreview && activeSection !== 'live-preview'
                ? 'xl:col-span-7'
                : 'xl:col-span-12'
            }`}
          >
            <ErrorBoundary onReset={() => setActiveSection('couple-family')}>
              {activeSection === 'templates' && (
                <div className="space-y-6">
                  <div className="border-b border-[#E6DFD1] pb-4">
                    <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
                      Choose & Switch Template
                    </h2>
                    <p className="text-xs text-[#6B645A] mt-0.5">
                      Preview any design and switch at any time. All of your couple details, events, photos, and guests stay intact.
                    </p>
                  </div>
                  <TemplateGallery
                    selectedTemplateId={theme}
                    onSelectTemplate={handleSelectTemplate}
                    actionLabel="Use This Template"
                    compactHeader
                  />
                </div>
              )}

              {activeSection === 'couple-family' && (
                <CoupleFamilySection
                  titleEn={titleEn}
                  setTitleEn={setTitleEn}
                  titleMl={titleMl}
                  setTitleMl={setTitleMl}
                  slug={slug}
                  setSlug={setSlug}
                  descriptionEn={descriptionEn}
                  setDescriptionEn={setDescriptionEn}
                  descriptionMl={descriptionMl}
                  setDescriptionMl={setDescriptionMl}
                  groomNameEn={groomNameEn}
                  setGroomNameEn={setGroomNameEn}
                  groomNameMl={groomNameMl}
                  setGroomNameMl={setGroomNameMl}
                  groomTitleEn={groomTitleEn}
                  setGroomTitleEn={setGroomTitleEn}
                  groomTitleMl={groomTitleMl}
                  setGroomTitleMl={setGroomTitleMl}
                  groomBioEn={groomBioEn}
                  setGroomBioEn={setGroomBioEn}
                  groomBioMl={groomBioMl}
                  setGroomBioMl={setGroomBioMl}
                  groomPhotoUrl={groomPhotoUrl}
                  setGroomPhotoUrl={setGroomPhotoUrl}
                  brideNameEn={brideNameEn}
                  setBrideNameEn={setBrideNameEn}
                  brideNameMl={brideNameMl}
                  setBrideNameMl={setBrideNameMl}
                  brideTitleEn={brideTitleEn}
                  setBrideTitleEn={setBrideTitleEn}
                  brideTitleMl={brideTitleMl}
                  setBrideTitleMl={setBrideTitleMl}
                  brideBioEn={brideBioEn}
                  setBrideBioEn={setBrideBioEn}
                  brideBioMl={brideBioMl}
                  setBrideBioMl={setBrideBioMl}
                  bridePhotoUrl={bridePhotoUrl}
                  setBridePhotoUrl={setBridePhotoUrl}
                  couplePhotoUrl={couplePhotoUrl}
                  setCouplePhotoUrl={setCouplePhotoUrl}
                  storyEn={storyEn}
                  setStoryEn={setStoryEn}
                  storyMl={storyMl}
                  setStoryMl={setStoryMl}
                  familyMembers={familyMembers}
                  invitationId={currentInvitationId}
                  onEnsureDraft={ensureDraftCreated}
                  onSaveFamilyMember={handleSaveFamilyMember}
                  onDeleteFamilyMember={handleDeleteFamilyMember}
                  onSaveCoupleSection={async () => {
                    await handleSaveAll();
                  }}
                  onDirty={markDirty}
                  isSaving={saveStatus === 'saving'}
                />
              )}

              {activeSection === 'events-venues' && (
                <EventsVenuesSection
                  weddingDate={weddingDate}
                  setWeddingDate={setWeddingDate}
                  events={events}
                  venues={venues}
                  onSaveWeddingDate={async () => {
                    await handleSaveAll();
                  }}
                  onSaveEvent={handleSaveEvent}
                  onDeleteEvent={handleDeleteEvent}
                  onSaveVenue={handleSaveVenue}
                  onDeleteVenue={handleDeleteVenue}
                  onDirty={markDirty}
                  isSaving={saveStatus === 'saving'}
                />
              )}

              {activeSection === 'design-layout' && (
                <DesignLayoutSection
                  activeTemplate={activeTemplate}
                  fontPairing={fontPairing}
                  setFontPairing={setFontPairing}
                  accentColor={accentColor}
                  setAccentColor={setAccentColor}
                  coverStyle={coverStyle}
                  setCoverStyle={setCoverStyle}
                  enableAnimations={enableAnimations}
                  setEnableAnimations={setEnableAnimations}
                  sectionVisibility={sectionVisibility}
                  onToggleSectionVisibility={handleToggleSectionVisibility}
                  sectionOrder={sectionOrder}
                  onMoveSectionOrder={handleMoveSectionOrder}
                  onResetOrder={() =>
                    setSectionOrder(normalizeSectionOrder(DEFAULT_SECTION_ORDER))
                  }
                  onSaveDesign={async () => {
                    await handleSaveAll();
                  }}
                  onDirty={markDirty}
                  isSaving={saveStatus === 'saving'}
                />
              )}

              {activeSection === 'gallery-music' && (
                <div className="space-y-8">
                  <div className="border-b border-[#E6DFD1] pb-4">
                    <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
                      Gallery & Background Music
                    </h2>
                    <p className="text-xs text-[#6B645A] mt-0.5">
                      Upload and organize wedding photos, edit captions, and configure ambient invitation music.
                    </p>
                  </div>

                  {/* Background Music Card */}
                  <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Music className="w-4 h-4 text-[#B89452]" />
                        <h3 className="font-serif text-base font-semibold">Background Music</h3>
                      </div>
                      <label className="inline-flex items-center space-x-2 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enableMusic}
                          onChange={(e) => {
                            setEnableMusic(e.target.checked);
                            markDirty();
                          }}
                          className="w-4 h-4 accent-[#B89452]"
                        />
                        <span>Enable Music Player</span>
                      </label>
                    </div>
                    {enableMusic && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="url"
                          value={musicUrl}
                          onChange={(e) => {
                            setMusicUrl(e.target.value);
                            markDirty();
                          }}
                          placeholder="https://example.com/wedding-melody.mp3"
                          className="flex-1 px-3 py-2 bg-white border border-[#E6DFD1] rounded-sm text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveAll()}
                          className="px-4 py-2 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm"
                        >
                          Save Music
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Photo Gallery */}
                  {currentInvitationId ? (
                    <GalleryManagement invitationId={currentInvitationId} />
                  ) : (
                    renderNeedsDraftPrompt('Photo Gallery')
                  )}
                </div>
              )}

              {activeSection === 'gifts-partners' && (
                <div className="space-y-10">
                  <div className="border-b border-[#E6DFD1] pb-4">
                    <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
                      Gifts & Wedding Partners
                    </h2>
                    <p className="text-xs text-[#6B645A] mt-0.5">
                      Configure UPI gift contributions and manage wedding sponsors & service partners.
                    </p>
                  </div>
                  {currentInvitationId ? (
                    <>
                      <GiftManagement invitationId={currentInvitationId} />
                      <div className="border-t border-[#E6DFD1] pt-8">
                        <SponsorManagement invitationId={currentInvitationId} />
                      </div>
                    </>
                  ) : (
                    renderNeedsDraftPrompt('Gifts & Partners')
                  )}
                </div>
              )}

              {activeSection === 'guests' && (
                <div className="space-y-6">
                  <div className="border-b border-[#E6DFD1] pb-4">
                    <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
                      Guest Management
                    </h2>
                    <p className="text-xs text-[#6B645A] mt-0.5">
                      Track guest registrations across Bride Side, Groom Side, and Common Friends, export CSVs, and manage notes.
                    </p>
                  </div>
                  {currentInvitationId ? (
                    <GuestManagement invitationId={currentInvitationId} />
                  ) : (
                    renderNeedsDraftPrompt('Guest Management')
                  )}
                </div>
              )}

              {activeSection === 'live-preview' && (
                <div className="space-y-4">
                  <div className="border-b border-[#E6DFD1] pb-4">
                    <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
                      Live Invitation Preview
                    </h2>
                    <p className="text-xs text-[#6B645A] mt-0.5">
                      Switch between Desktop & Mobile and English & Malayalam to inspect your invitation.
                    </p>
                  </div>
                  {renderPreviewWidget()}
                </div>
              )}
            </ErrorBoundary>
          </main>

          {/* Desktop Split Live Preview */}
          {showSplitPreview && activeSection !== 'live-preview' && (
            <aside className="hidden xl:block xl:col-span-5 sticky top-20">
              <ErrorBoundary fallbackTitle="Preview failed to render">
                {renderPreviewWidget()}
              </ErrorBoundary>
            </aside>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Live Preview Overlay */}
      {mobilePreviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 xl:hidden">
          <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm w-full max-w-3xl max-h-[92vh] overflow-y-auto p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E6DFD1] pb-2">
              <span className="font-serif text-base font-semibold">Live Preview</span>
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                className="px-3 py-1 border border-[#E6DFD1] bg-white text-xs font-semibold rounded-sm"
              >
                Close
              </button>
            </div>
            {renderPreviewWidget()}
          </div>
        </div>
      )}

      {/* Template Switch Confirmation Modal */}
      <TemplateSwitchModal
        isOpen={Boolean(pendingSwitchTemplate)}
        currentTemplate={activeTemplate}
        targetTemplate={pendingSwitchTemplate}
        hasCustomDesignOverrides
        onCancel={() => setPendingSwitchTemplate(null)}
        onConfirmKeepOverrides={() => {
          if (!pendingSwitchTemplate) return;
          setTheme(pendingSwitchTemplate.id);
          setPendingSwitchTemplate(null);
          markDirty();
          showToast(
            'success',
            `Switched to ${pendingSwitchTemplate.name} while keeping your custom colours & section order.`
          );
        }}
        onConfirmUseTemplateDefaults={() => {
          if (!pendingSwitchTemplate) return;
          setTheme(pendingSwitchTemplate.id);
          setFontPairing(pendingSwitchTemplate.fontPairing);
          setAccentColor(pendingSwitchTemplate.palette.accent);
          setSectionOrder(normalizeSectionOrder(pendingSwitchTemplate.defaultSectionOrder));
          setPendingSwitchTemplate(null);
          markDirty();
          showToast(
            'success',
            `Switched to ${pendingSwitchTemplate.name}. All wedding details are preserved.`
          );
        }}
      />

      {/* Publish & Share Modal */}
      <PublishModal
        isOpen={publishModalOpen}
        isPublished={isPublished}
        isPublishing={isPublishing}
        titleEn={titleEn}
        slug={slug}
        groomNameEn={groomNameEn}
        brideNameEn={brideNameEn}
        weddingDate={weddingDate}
        templateName={activeTemplate.name}
        validationErrors={publishValidationErrors}
        onClose={() => setPublishModalOpen(false)}
        onConfirmPublish={async () => {
          setIsPublishing(true);
          try {
            await handleSaveAll(true);
          } finally {
            setIsPublishing(false);
          }
        }}
        onViewPublic={onViewPublic}
      />
    </div>
  );
};
