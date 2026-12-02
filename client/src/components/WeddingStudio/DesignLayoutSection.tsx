import React from 'react';
import {
  Palette,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Sparkles,
  Save,
} from 'lucide-react';
import { InvitationTemplateConfig } from '../../data/templates';
import {
  INVITATION_SECTION_LABELS,
  isSectionVisible,
} from '../../data/sectionConfig';
import { InvitationSectionKey, SectionVisibilityMap } from '../../types';

interface DesignLayoutSectionProps {
  activeTemplate: InvitationTemplateConfig;
  fontPairing: string;
  setFontPairing: (v: string) => void;
  accentColor: string;
  setAccentColor: (v: string) => void;
  coverStyle: string;
  setCoverStyle: (v: string) => void;
  enableAnimations: boolean;
  setEnableAnimations: (v: boolean) => void;
  sectionVisibility: SectionVisibilityMap;
  onToggleSectionVisibility: (key: InvitationSectionKey) => void;
  sectionOrder: InvitationSectionKey[];
  onMoveSectionOrder: (index: number, dir: 'up' | 'down') => void;
  onResetOrder: () => void;
  onSaveDesign: () => Promise<void>;
  onDirty: () => void;
  isSaving: boolean;
}

const ACCENT_PRESETS = ['#B89452', '#C5A059', '#D4AF37', '#8B5A2B', '#183D32', '#6D2E46'];

export const DesignLayoutSection: React.FC<DesignLayoutSectionProps> = ({
  activeTemplate,
  fontPairing,
  setFontPairing,
  accentColor,
  setAccentColor,
  coverStyle,
  setCoverStyle,
  enableAnimations,
  setEnableAnimations,
  sectionVisibility,
  onToggleSectionVisibility,
  sectionOrder,
  onMoveSectionOrder,
  onResetOrder,
  onSaveDesign,
  onDirty,
  isSaving,
}) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6DFD1] pb-4">
        <div>
          <h2 className="text-xl font-serif font-semibold text-[#1C1A17]">
            Design & Layout
          </h2>
          <p className="text-xs text-[#6B645A] mt-0.5">
            Customize typography, accent colours, cover framing, subtle animations, and section visibility/order.
          </p>
        </div>
        <button
          type="button"
          onClick={onSaveDesign}
          disabled={isSaving}
          className="px-4 py-2 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm hover:opacity-90 inline-flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <Save className="w-3.5 h-3.5 text-[#B89452]" />
          <span>{isSaving ? 'Saving...' : 'Save Design'}</span>
        </button>
      </div>

      {/* Template Summary Banner */}
      <div className="p-4 bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Palette className="w-5 h-5 text-[#B89452]" />
          <div>
            <p className="text-xs font-semibold text-[#1C1A17]">
              Active Template: {activeTemplate.name}
            </p>
            <p className="text-[11px] text-[#6B645A]">
              Hero Layout: {activeTemplate.heroLayout} · Events Layout: {activeTemplate.eventLayout}
            </p>
          </div>
        </div>
      </div>

      {/* Typography, Accent Colour, Cover Framing, Animations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
          <label className="block text-xs uppercase tracking-wider font-semibold text-[#1C1A17]">
            Font Pairing
          </label>
          <select
            value={fontPairing}
            onChange={(e) => {
              setFontPairing(e.target.value);
              onDirty();
            }}
            className="w-full px-3 py-2 bg-white border border-[#E6DFD1] rounded-sm text-xs"
          >
            <option value="cormorant-lato">Cormorant Garamond + Lato (Editorial Classic)</option>
            <option value="playfair-jakarta">Playfair Display + Plus Jakarta Sans (Modern Luxury)</option>
          </select>

          <label className="block text-xs uppercase tracking-wider font-semibold text-[#1C1A17] pt-2">
            Cover & Hero Framing
          </label>
          <select
            value={coverStyle}
            onChange={(e) => {
              setCoverStyle(e.target.value);
              onDirty();
            }}
            className="w-full px-3 py-2 bg-white border border-[#E6DFD1] rounded-sm text-xs"
          >
            <option value="template-default">Template Default Framing</option>
            <option value="centered-framed">Centered Editorial Frame</option>
            <option value="full-bleed">Full-Bleed Backdrop</option>
            <option value="minimal-crest">Minimal Crest Header</option>
          </select>
        </div>

        <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
          <label className="block text-xs uppercase tracking-wider font-semibold text-[#1C1A17]">
            Accent Colour
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setAccentColor(c);
                  onDirty();
                }}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  accentColor === c ? 'border-[#1C1A17] scale-110' : 'border-white shadow-sm'
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
            <input
              type="color"
              value={accentColor}
              onChange={(e) => {
                setAccentColor(e.target.value);
                onDirty();
              }}
              className="w-9 h-8 p-0 border border-[#E6DFD1] rounded-sm cursor-pointer bg-white"
              title="Custom colour picker"
            />
          </div>

          <div className="pt-3 border-t border-[#E6DFD1]">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-[#B89452]" />
                <div>
                  <span className="text-xs font-semibold text-[#1C1A17] block">
                    Subtle Entrance Animations
                  </span>
                  <span className="text-[11px] text-[#6B645A]">
                    Enable gentle section transitions where supported
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={enableAnimations}
                onChange={(e) => {
                  setEnableAnimations(e.target.checked);
                  onDirty();
                }}
                className="w-4 h-4 accent-[#B89452]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Section Visibility & Ordering */}
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-base font-semibold text-[#1C1A17]">
              Section Visibility & Order
            </h3>
            <p className="text-[11px] text-[#6B645A]">
              Show or hide any of the 10 invitation sections and reorder them for your public website.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetOrder();
              onDirty();
            }}
            className="px-3 py-1.5 border border-[#E6DFD1] bg-white text-xs rounded-sm hover:border-[#B89452] inline-flex items-center space-x-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Order</span>
          </button>
        </div>

        <div className="space-y-2">
          {sectionOrder.map((secKey, idx) => {
            const visible = isSectionVisible(sectionVisibility, secKey);
            const meta = INVITATION_SECTION_LABELS[secKey];
            return (
              <div
                key={secKey}
                className={`p-3 rounded-sm border flex items-center justify-between gap-3 transition-colors ${
                  visible
                    ? 'bg-white border-[#E6DFD1]'
                    : 'bg-[#FAF9F6]/60 border-[#E6DFD1]/60 opacity-65'
                }`}
              >
                <div>
                  <span className="text-xs font-semibold text-[#1C1A17]">
                    {meta?.label || secKey}
                  </span>
                  {meta?.description && (
                    <p className="text-[11px] text-[#6B645A]">{meta.description}</p>
                  )}
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      onMoveSectionOrder(idx, 'up');
                      onDirty();
                    }}
                    className="p-1.5 border border-[#E6DFD1] rounded-sm disabled:opacity-30 hover:bg-[#FAF9F6]"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sectionOrder.length - 1}
                    onClick={() => {
                      onMoveSectionOrder(idx, 'down');
                      onDirty();
                    }}
                    className="p-1.5 border border-[#E6DFD1] rounded-sm disabled:opacity-30 hover:bg-[#FAF9F6]"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleSectionVisibility(secKey);
                      onDirty();
                    }}
                    className={`px-2.5 py-1.5 rounded-sm text-[11px] font-semibold inline-flex items-center space-x-1 border ${
                      visible
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-[#FAF9F6] border-[#E6DFD1] text-[#6B645A]'
                    }`}
                  >
                    {visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{visible ? 'Visible' : 'Hidden'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
