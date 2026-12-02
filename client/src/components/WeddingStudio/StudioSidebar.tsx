import React from 'react';
import {
  Sparkles,
  Heart,
  Calendar,
  Palette,
  Camera,
  Gift,
  Users,
  Eye,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { STUDIO_SECTIONS, StudioSectionId, StudioChecklistItem } from './studioTypes';

const SECTION_ICONS: Record<StudioSectionId, React.FC<{ className?: string }>> = {
  templates: Sparkles,
  'couple-family': Heart,
  'events-venues': Calendar,
  'design-layout': Palette,
  'gallery-music': Camera,
  'gifts-partners': Gift,
  guests: Users,
  'live-preview': Eye,
};

interface StudioSidebarProps {
  activeSection: StudioSectionId;
  onSelectSection: (section: StudioSectionId) => void;
  checklist: StudioChecklistItem[];
  isNewOrDraft: boolean;
}

export const StudioSidebar: React.FC<StudioSidebarProps> = ({
  activeSection,
  onSelectSection,
  checklist,
  isNewOrDraft,
}) => {
  const completedCount = checklist.filter((c) => c.completed).length;

  return (
    <>
      {/* Mobile / Tablet horizontal tab bar */}
      <div className="lg:hidden overflow-x-auto border-b border-[#E6DFD1] bg-white px-3 py-2">
        <div className="flex items-center space-x-1.5 min-w-max">
          {STUDIO_SECTIONS.map((sec) => {
            const Icon = SECTION_ICONS[sec.id];
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`px-3 py-2 rounded-sm text-xs font-medium flex items-center space-x-1.5 transition-all whitespace-nowrap border ${
                  active
                    ? 'bg-[#1C1A17] text-[#FAF9F6] border-[#1C1A17]'
                    : 'bg-[#FAF9F6] text-[#1C1A17] border-[#E6DFD1] hover:border-[#B89452]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#B89452]' : 'text-[#6B645A]'}`} />
                <span>{sec.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop vertical left sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 xl:w-72 flex-shrink-0 space-y-4">
        <nav
          aria-label="Wedding Studio sections"
          className="bg-white border border-[#E6DFD1] rounded-sm p-2 space-y-1 shadow-sm"
        >
          <div className="px-3 pt-2 pb-1.5">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#6B645A]">
              Studio Sections
            </span>
          </div>
          {STUDIO_SECTIONS.map((sec, idx) => {
            const Icon = SECTION_ICONS[sec.id];
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`w-full flex items-start space-x-3 px-3 py-2.5 rounded-sm text-left transition-all border ${
                  active
                    ? 'bg-[#1C1A17] text-[#FAF9F6] border-[#1C1A17] shadow-sm'
                    : 'bg-transparent text-[#1C1A17] border-transparent hover:bg-[#FAF9F6] hover:border-[#E6DFD1]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                    active ? 'text-[#B89452]' : 'text-[#B89452]'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide">
                      {idx + 1}. {sec.label}
                    </span>
                  </div>
                  <p
                    className={`text-[10px] mt-0.5 leading-snug ${
                      active ? 'text-[#FAF9F6]/75' : 'text-[#6B645A]'
                    }`}
                  >
                    {sec.description}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Non-blocking Onboarding Checklist for new/draft invitations */}
        {isNewOrDraft && checklist.length > 0 && (
          <div className="bg-white border border-[#E6DFD1] rounded-sm p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest font-semibold text-[#1C1A17]">
                Setup Checklist
              </span>
              <span className="text-[11px] font-mono text-[#B89452] font-semibold">
                {completedCount}/{checklist.length}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#FAF9F6] rounded-full overflow-hidden border border-[#E6DFD1]">
              <div
                className="h-full bg-[#B89452] transition-all"
                style={{
                  width: `${Math.round((completedCount / checklist.length) * 100)}%`,
                }}
              />
            </div>
            <ul className="space-y-1.5">
              {checklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectSection(item.targetSection)}
                    className="w-full flex items-center space-x-2 text-left text-[11px] py-1 px-1.5 rounded-sm hover:bg-[#FAF9F6] transition-colors"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-[#B89452] flex-shrink-0" />
                    )}
                    <span
                      className={
                        item.completed ? 'line-through text-[#6B645A]' : 'text-[#1C1A17] font-medium'
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </>
  );
};
