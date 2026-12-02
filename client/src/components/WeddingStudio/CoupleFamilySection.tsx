import React, { useState } from 'react';
import {
  Heart,
  Users,
  Plus,
  Edit2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Save,
} from 'lucide-react';
import { BilingualInput } from '../BilingualInput';
import { FamilyMember, FamilySide } from '../../types';
import { api, resolveMediaUrl } from '../../services/api';

interface CoupleFamilySectionProps {
  titleEn: string;
  setTitleEn: (v: string) => void;
  titleMl: string;
  setTitleMl: (v: string) => void;
  slug: string;
  setSlug: (v: string) => void;
  descriptionEn: string;
  setDescriptionEn: (v: string) => void;
  descriptionMl: string;
  setDescriptionMl: (v: string) => void;

  groomNameEn: string;
  setGroomNameEn: (v: string) => void;
  groomNameMl: string;
  setGroomNameMl: (v: string) => void;
  groomTitleEn: string;
  setGroomTitleEn: (v: string) => void;
  groomTitleMl: string;
  setGroomTitleMl: (v: string) => void;
  groomBioEn: string;
  setGroomBioEn: (v: string) => void;
  groomBioMl: string;
  setGroomBioMl: (v: string) => void;
  groomPhotoUrl: string;
  setGroomPhotoUrl: (v: string) => void;

  brideNameEn: string;
  setBrideNameEn: (v: string) => void;
  brideNameMl: string;
  setBrideNameMl: (v: string) => void;
  brideTitleEn: string;
  setBrideTitleEn: (v: string) => void;
  brideTitleMl: string;
  setBrideTitleMl: (v: string) => void;
  brideBioEn: string;
  setBrideBioEn: (v: string) => void;
  brideBioMl: string;
  setBrideBioMl: (v: string) => void;
  bridePhotoUrl: string;
  setBridePhotoUrl: (v: string) => void;

  couplePhotoUrl: string;
  setCouplePhotoUrl: (v: string) => void;
  storyEn: string;
  setStoryEn: (v: string) => void;
  storyMl: string;
  setStoryMl: (v: string) => void;

  familyMembers: FamilyMember[];
  invitationId: string | null;
  onEnsureDraft: () => Promise<string | null>;
  onSaveFamilyMember: (member: Partial<FamilyMember>) => Promise<void>;
  onDeleteFamilyMember: (memberId: string) => Promise<void>;
  onSaveCoupleSection: () => Promise<void>;
  onDirty: () => void;
  isSaving: boolean;
}

export const CoupleFamilySection: React.FC<CoupleFamilySectionProps> = ({
  titleEn,
  setTitleEn,
  titleMl,
  setTitleMl,
  slug,
  setSlug,
  descriptionEn,
  setDescriptionEn,
  descriptionMl,
  setDescriptionMl,
  groomNameEn,
  setGroomNameEn,
  groomNameMl,
  setGroomNameMl,
  groomTitleEn,
  setGroomTitleEn,
  groomTitleMl,
  setGroomTitleMl,
  groomBioEn,
  setGroomBioEn,
  groomBioMl,
  setGroomBioMl,
  groomPhotoUrl,
  setGroomPhotoUrl,
  brideNameEn,
  setBrideNameEn,
  brideNameMl,
  setBrideNameMl,
  brideTitleEn,
  setBrideTitleEn,
  brideTitleMl,
  setBrideTitleMl,
  brideBioEn,
  setBrideBioEn,
  brideBioMl,
  setBrideBioMl,
  bridePhotoUrl,
  setBridePhotoUrl,
  couplePhotoUrl,
  setCouplePhotoUrl,
  storyEn,
  setStoryEn,
  storyMl,
  setStoryMl,
  familyMembers,
  invitationId,
  onEnsureDraft,
  onSaveFamilyMember,
  onDeleteFamilyMember,
  onSaveCoupleSection,
  onDirty,
  isSaving,
}) => {
  const [slugStatus, setSlugStatus] = useState<{ available: boolean; message: string } | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<'groom' | 'bride' | 'couple' | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [editingFamily, setEditingFamily] = useState<Partial<FamilyMember> | null>(null);
  const [familyNameEn, setFamilyNameEn] = useState('');
  const [familyNameMl, setFamilyNameMl] = useState('');
  const [familyRelationEn, setFamilyRelationEn] = useState('');
  const [familyRelationMl, setFamilyRelationMl] = useState('');
  const [familyDescEn, setFamilyDescEn] = useState('');
  const [familyDescMl, setFamilyDescMl] = useState('');
  const [familySide, setFamilySide] = useState<FamilySide>('GROOM');

  const handleCheckSlug = async (val: string) => {
    const clean = val.trim().toLowerCase();
    setSlug(clean);
    onDirty();
    if (clean.length < 3) {
      setSlugStatus(null);
      return;
    }
    try {
      const res = await api.checkSlug(clean, invitationId || undefined);
      setSlugStatus({ available: res.available, message: res.message });
    } catch {
      setSlugStatus(null);
    }
  };

  const handlePhotoUpload = async (
    target: 'groom' | 'bride' | 'couple',
    file: File | undefined
  ) => {
    if (!file) return;
    setPhotoError(null);
    setUploadingTarget(target);
    try {
      const activeId = await onEnsureDraft();
      if (!activeId) {
        setPhotoError('Please enter an invitation title first to upload photos.');
        return;
      }

      const fileData = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });

      const res = await api.uploadGalleryPhoto(activeId, {
        fileName: file.name,
        fileData,
        captionEn: target === 'groom' ? 'Groom Portrait' : target === 'bride' ? 'Bride Portrait' : 'Couple Portrait',
      });

      const uploadedUrl = (res.data?.media as any)?.imageUrl || (res.data?.media as any)?.url || '';
      if (uploadedUrl) {
        if (target === 'groom') setGroomPhotoUrl(uploadedUrl);
        if (target === 'bride') setBridePhotoUrl(uploadedUrl);
        if (target === 'couple') setCouplePhotoUrl(uploadedUrl);
        onDirty();
      }
    } catch (err: any) {
      setPhotoError(err.message || 'Failed to upload photo.');
    } finally {
      setUploadingTarget(null);
    }
  };

  const openFamilyForm = (member?: FamilyMember) => {
    if (member) {
      setEditingFamily(member);
      setFamilyNameEn(member.nameEn);
      setFamilyNameMl(member.nameMl || '');
      setFamilyRelationEn(member.relationEn);
      setFamilyRelationMl(member.relationMl || '');
      setFamilyDescEn(member.descriptionEn || '');
      setFamilyDescMl(member.descriptionMl || '');
      setFamilySide(member.side);
    } else {
      setEditingFamily({});
      setFamilyNameEn('');
      setFamilyNameMl('');
      setFamilyRelationEn('');
      setFamilyRelationMl('');
      setFamilyDescEn('');
      setFamilyDescMl('');
      setFamilySide('GROOM');
    }
  };

  const submitFamilyForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyNameEn.trim() || !familyRelationEn.trim()) return;
    await onSaveFamilyMember({
      id: editingFamily?.id,
      nameEn: familyNameEn.trim(),
      nameMl: familyNameMl.trim() || null,
      relationEn: familyRelationEn.trim(),
      relationMl: familyRelationMl.trim() || null,
      descriptionEn: familyDescEn.trim() || null,
      descriptionMl: familyDescMl.trim() || null,
      side: familySide,
    });
    setEditingFamily(null);
  };

  const renderPhotoField = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    target: 'groom' | 'bride' | 'couple'
  ) => (
    <div className="space-y-2">
      <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#1C1A17]">
        {label}
      </label>
      <div className="flex items-center gap-3">
        {value ? (
          <img
            src={resolveMediaUrl(value)}
            alt={label}
            className="w-14 h-14 object-cover rounded-sm border border-[#E6DFD1] flex-shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-sm border border-dashed border-[#E6DFD1] bg-[#FAF9F6] flex items-center justify-center text-[10px] text-[#6B645A] flex-shrink-0">
            No Photo
          </div>
        )}
        <div className="flex-1 space-y-1.5">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              onDirty();
            }}
            placeholder="Paste image URL or upload below"
            className="w-full px-3 py-1.5 bg-white border border-[#E6DFD1] rounded-sm text-xs focus:outline-none focus:border-[#B89452]"
          />
          <label className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-[#FAF9F6] border border-[#E6DFD1] hover:border-[#B89452] rounded-sm text-[11px] font-medium cursor-pointer">
            <Upload className="w-3 h-3 text-[#B89452]" />
            <span>{uploadingTarget === target ? 'Uploading...' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploadingTarget === target}
              onChange={(e) => handlePhotoUpload(target, e.target.files?.[0])}
            />
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6DFD1] pb-4">
        <div>
          <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
            Couple & Family Details
          </h2>
          <p className="text-xs text-[#6B645A] mt-0.5">
            Edit invitation title, URL slug, bride & groom profiles, couple photos, story, and family lineage in English & Malayalam.
          </p>
        </div>
        <button
          type="button"
          onClick={onSaveCoupleSection}
          disabled={isSaving}
          className="px-4 py-2 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm hover:opacity-90 inline-flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <Save className="w-3.5 h-3.5 text-[#B89452]" />
          <span>{isSaving ? 'Saving...' : 'Save Couple Details'}</span>
        </button>
      </div>

      {photoError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-900 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{photoError}</span>
        </div>
      )}

      {/* Invitation Identity */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
        <h3 className="text-sm font-serif font-semibold text-[#1C1A17]">
          Invitation Title & Custom Link
        </h3>
        <BilingualInput
          label="Invitation Title"
          required
          englishValue={titleEn}
          malayalamValue={titleMl}
          onEnglishChange={(v) => {
            setTitleEn(v);
            onDirty();
          }}
          onMalayalamChange={(v) => {
            setTitleMl(v);
            onDirty();
          }}
          englishPlaceholder="e.g. Arjun & Meera Wedding"
          malayalamPlaceholder="ഉദാ: അർജുൻ & മീര വിവാഹം"
        />

        <div>
          <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#1C1A17] mb-1">
            Invitation URL Slug
          </label>
          <div className="flex items-center">
            <span className="px-3 py-2 bg-white border border-r-0 border-[#E6DFD1] text-xs font-mono text-[#6B645A] rounded-l-sm">
              /invitation/
            </span>
            <input
              type="text"
              value={slug}
              onChange={(e) => handleCheckSlug(e.target.value)}
              className="flex-1 px-3 py-2 bg-white border border-[#E6DFD1] rounded-r-sm text-xs font-mono focus:outline-none focus:border-[#B89452]"
              placeholder="arjun-and-meera"
            />
          </div>
          {slugStatus && (
            <p
              className={`text-[11px] mt-1 flex items-center space-x-1 ${
                slugStatus.available ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {slugStatus.available ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <AlertCircle className="w-3 h-3" />
              )}
              <span>{slugStatus.message}</span>
            </p>
          )}
        </div>

        <BilingualInput
          label="Welcome / Invitation Subtitle"
          isTextarea
          englishValue={descriptionEn}
          malayalamValue={descriptionMl}
          onEnglishChange={(v) => {
            setDescriptionEn(v);
            onDirty();
          }}
          onMalayalamChange={(v) => {
            setDescriptionMl(v);
            onDirty();
          }}
          englishPlaceholder="With the blessings of our families, we invite you..."
        />
      </div>

      {/* Groom & Bride Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Groom */}
        <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E6DFD1] pb-2">
            <Heart className="w-4 h-4 text-[#B89452]" />
            <h3 className="font-serif text-base font-semibold text-[#1C1A17]">Groom Details</h3>
          </div>
          <BilingualInput
            label="Groom Full Name"
            required
            englishValue={groomNameEn}
            malayalamValue={groomNameMl}
            onEnglishChange={(v) => {
              setGroomNameEn(v);
              onDirty();
            }}
            onMalayalamChange={(v) => {
              setGroomNameMl(v);
              onDirty();
            }}
          />
          <BilingualInput
            label="Title / Profession / Parents Line"
            englishValue={groomTitleEn}
            malayalamValue={groomTitleMl}
            onEnglishChange={(v) => {
              setGroomTitleEn(v);
              onDirty();
            }}
            onMalayalamChange={(v) => {
              setGroomTitleMl(v);
              onDirty();
            }}
          />
          <BilingualInput
            label="Groom Bio"
            isTextarea
            englishValue={groomBioEn}
            malayalamValue={groomBioMl}
            onEnglishChange={(v) => {
              setGroomBioEn(v);
              onDirty();
            }}
            onMalayalamChange={(v) => {
              setGroomBioMl(v);
              onDirty();
            }}
          />
          {renderPhotoField('Groom Photograph', groomPhotoUrl, setGroomPhotoUrl, 'groom')}
        </div>

        {/* Bride */}
        <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E6DFD1] pb-2">
            <Heart className="w-4 h-4 text-[#B89452]" />
            <h3 className="font-serif text-base font-semibold text-[#1C1A17]">Bride Details</h3>
          </div>
          <BilingualInput
            label="Bride Full Name"
            required
            englishValue={brideNameEn}
            malayalamValue={brideNameMl}
            onEnglishChange={(v) => {
              setBrideNameEn(v);
              onDirty();
            }}
            onMalayalamChange={(v) => {
              setBrideNameMl(v);
              onDirty();
            }}
          />
          <BilingualInput
            label="Title / Profession / Parents Line"
            englishValue={brideTitleEn}
            malayalamValue={brideTitleMl}
            onEnglishChange={(v) => {
              setBrideTitleEn(v);
              onDirty();
            }}
            onMalayalamChange={(v) => {
              setBrideTitleMl(v);
              onDirty();
            }}
          />
          <BilingualInput
            label="Bride Bio"
            isTextarea
            englishValue={brideBioEn}
            malayalamValue={brideBioMl}
            onEnglishChange={(v) => {
              setBrideBioEn(v);
              onDirty();
            }}
            onMalayalamChange={(v) => {
              setBrideBioMl(v);
              onDirty();
            }}
          />
          {renderPhotoField('Bride Photograph', bridePhotoUrl, setBridePhotoUrl, 'bride')}
        </div>
      </div>

      {/* Couple Photo & Our Story */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
        <h3 className="font-serif text-base font-semibold text-[#1C1A17]">
          Couple Hero Photo & Our Story
        </h3>
        {renderPhotoField('Couple Cover / Portrait Photo', couplePhotoUrl, setCouplePhotoUrl, 'couple')}
        <BilingualInput
          label="Our Story"
          isTextarea
          englishValue={storyEn}
          malayalamValue={storyMl}
          onEnglishChange={(v) => {
            setStoryEn(v);
            onDirty();
          }}
          onMalayalamChange={(v) => {
            setStoryMl(v);
            onDirty();
          }}
          englishPlaceholder="Share how your journey together began..."
        />
      </div>

      {/* Family Lineage */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-[#B89452]" />
            <h3 className="font-serif text-base font-semibold text-[#1C1A17]">
              Family Lineage & Elders ({familyMembers.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => openFamilyForm()}
            className="px-3 py-1.5 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm inline-flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5 text-[#B89452]" />
            <span>Add Family Member</span>
          </button>
        </div>

        {editingFamily && (
          <form
            onSubmit={submitFamilyForm}
            className="bg-white border border-[#E6DFD1] rounded-sm p-4 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold mb-1">
                  Family Side
                </label>
                <select
                  value={familySide}
                  onChange={(e) => setFamilySide(e.target.value as FamilySide)}
                  className="w-full px-3 py-2 border border-[#E6DFD1] rounded-sm text-xs bg-white"
                >
                  <option value="GROOM">Groom's Family</option>
                  <option value="BRIDE">Bride's Family</option>
                  <option value="BOTH">Both / Elders</option>
                </select>
              </div>
            </div>
            <BilingualInput
              label="Member Name"
              required
              englishValue={familyNameEn}
              malayalamValue={familyNameMl}
              onEnglishChange={setFamilyNameEn}
              onMalayalamChange={setFamilyNameMl}
            />
            <BilingualInput
              label="Relation (e.g. Father of Groom)"
              required
              englishValue={familyRelationEn}
              malayalamValue={familyRelationMl}
              onEnglishChange={setFamilyRelationEn}
              onMalayalamChange={setFamilyRelationMl}
            />
            <BilingualInput
              label="Short Note (Optional)"
              englishValue={familyDescEn}
              malayalamValue={familyDescMl}
              onEnglishChange={setFamilyDescEn}
              onMalayalamChange={setFamilyDescMl}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingFamily(null)}
                className="px-3 py-1.5 border border-[#E6DFD1] text-xs rounded-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 bg-[#B89452] text-white text-xs font-semibold rounded-sm"
              >
                {editingFamily.id ? 'Update Member' : 'Add Member'}
              </button>
            </div>
          </form>
        )}

        {familyMembers.length === 0 ? (
          <p className="text-xs text-[#6B645A] italic">
            No family members added yet. Add parents, grandparents, or siblings to display in your Family section.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {familyMembers.map((fam) => (
              <div
                key={fam.id}
                className="p-3.5 bg-white border border-[#E6DFD1] rounded-sm flex items-start justify-between gap-2"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-mono text-[#B89452] font-semibold">
                    {fam.side}
                  </span>
                  <h4 className="font-semibold text-sm text-[#1C1A17]">{fam.nameEn}</h4>
                  <p className="text-xs text-[#6B645A]">{fam.relationEn}</p>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => openFamilyForm(fam)}
                    className="p-1.5 text-[#6B645A] hover:text-[#1C1A17]"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteFamilyMember(fam.id)}
                    className="p-1.5 text-[#6B645A] hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
