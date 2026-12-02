import React, { useState } from 'react';
import {
  Save,
  Eye,
  EyeOff,
  Globe,
  CheckCircle2,
  RefreshCw,
  Clock,
  User,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { SaveStatus } from './studioTypes';

interface StudioTopNavProps {
  title: string;
  coupleSummary: string;
  slug: string;
  isPublished: boolean;
  saveStatus: SaveStatus;
  showSplitPreview: boolean;
  userFullName?: string;
  userEmail?: string;
  onTogglePreview: () => void;
  onSaveDraft: () => void;
  onOpenPublish: () => void;
  onViewPublic?: () => void;
  onBackToDashboard: () => void;
  onLogout: () => void;
}

export const StudioTopNav: React.FC<StudioTopNavProps> = ({
  title,
  coupleSummary,
  slug,
  isPublished,
  saveStatus,
  showSplitPreview,
  userFullName,
  userEmail,
  onTogglePreview,
  onSaveDraft,
  onOpenPublish,
  onViewPublic,
  onBackToDashboard,
  onLogout,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#E6DFD1] backdrop-blur-md"
      style={{ backgroundColor: 'rgba(250, 249, 246, 0.96)', color: '#1C1A17' }}
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Left: Brand + Invitation Title */}
        <div className="flex items-center space-x-3 min-w-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center space-x-2.5 group flex-shrink-0"
            title="All Invitations / Dashboard"
          >
            <div className="w-9 h-9 rounded-sm bg-[#1C1A17] border border-[#B89452]/60 flex items-center justify-center text-[#FAF9F6] font-serif text-lg shadow-sm">
              വി
            </div>
            <div className="hidden sm:block text-left">
              <div className="flex items-center space-x-1.5">
                <span className="font-serif text-sm font-semibold tracking-wide text-[#1C1A17]">
                  Wedding Studio
                </span>
                <Sparkles className="w-3 h-3 text-[#B89452]" />
              </div>
              <span className="text-[10px] uppercase tracking-widest text-[#6B645A] block">
                Unified Workspace
              </span>
            </div>
          </button>

          <div className="h-6 w-px bg-[#E6DFD1] hidden md:block" />

          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <h1 className="font-serif text-sm sm:text-base font-semibold text-[#1C1A17] truncate max-w-[160px] sm:max-w-[260px]">
                {title || coupleSummary || 'Untitled Wedding'}
              </h1>
              <span
                className={`hidden sm:inline-flex items-center text-[9px] uppercase tracking-widest px-2 py-0.5 rounded-sm font-semibold ${
                  isPublished
                    ? 'bg-emerald-900/10 text-emerald-900 border border-emerald-700/20'
                    : 'bg-[#B89452]/15 text-[#7A5E29] border border-[#B89452]/30'
                }`}
              >
                {isPublished ? 'Published' : 'Draft'}
              </span>
            </div>
            <p className="text-[10px] font-mono text-[#6B645A] truncate hidden sm:block">
              /{slug || 'your-wedding-slug'}
            </p>
          </div>
        </div>

        {/* Right: Save Status, Preview, Save Draft, Publish, Profile */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 flex-shrink-0">
          {/* Save status indicator */}
          <div
            className={`hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-sm text-[11px] font-medium border ${
              saveStatus === 'saving'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : saveStatus === 'unsaved'
                ? 'bg-[#B89452]/10 border-[#B89452]/30 text-[#7A5E29]'
                : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            }`}
          >
            {saveStatus === 'saving' && <RefreshCw className="w-3 h-3 animate-spin" />}
            {saveStatus === 'unsaved' && <Clock className="w-3 h-3" />}
            {saveStatus === 'saved' && <CheckCircle2 className="w-3 h-3" />}
            <span>
              {saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'unsaved'
                ? 'Unsaved Changes'
                : 'Saved'}
            </span>
          </div>

          {/* Preview toggle */}
          <button
            type="button"
            onClick={onTogglePreview}
            className={`px-2.5 sm:px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold rounded-sm border transition-all flex items-center space-x-1.5 ${
              showSplitPreview
                ? 'bg-[#1C1A17] text-[#FAF9F6] border-[#1C1A17]'
                : 'bg-white text-[#1C1A17] border-[#E6DFD1] hover:border-[#B89452]'
            }`}
          >
            {showSplitPreview ? (
              <EyeOff className="w-3.5 h-3.5 text-[#B89452]" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-[#B89452]" />
            )}
            <span className="hidden sm:inline">Preview</span>
          </button>

          {/* Save Draft */}
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={saveStatus === 'saving'}
            className="px-2.5 sm:px-3.5 py-1.5 bg-white text-[#1C1A17] border border-[#E6DFD1] hover:border-[#B89452] text-[11px] uppercase tracking-wider font-semibold rounded-sm transition-all flex items-center space-x-1.5 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#B89452]" />
            <span className="hidden md:inline">Save Draft</span>
            <span className="md:hidden">Save</span>
          </button>

          {/* Publish Invitation */}
          <button
            type="button"
            onClick={onOpenPublish}
            className="px-3 sm:px-4 py-1.5 bg-[#B89452] hover:bg-[#a68446] text-white text-[11px] uppercase tracking-wider font-semibold rounded-sm transition-all flex items-center space-x-1.5 shadow-sm"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isPublished ? 'Publish & Share' : 'Publish'}</span>
          </button>

          {isPublished && onViewPublic && (
            <button
              type="button"
              onClick={onViewPublic}
              className="hidden xl:inline-flex p-1.5 border border-[#E6DFD1] bg-white hover:border-[#B89452] rounded-sm text-[#1C1A17]"
              title="Open live public invitation"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Account / Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center space-x-1.5 px-2 py-1.5 rounded-sm border border-[#E6DFD1] bg-white hover:border-[#B89452] text-xs text-[#1C1A17]"
              aria-label="Account menu"
            >
              <User className="w-3.5 h-3.5 text-[#B89452]" />
              <span className="hidden xl:inline max-w-[100px] truncate font-medium">
                {userFullName || 'Account'}
              </span>
              <ChevronDown className="w-3 h-3 text-[#6B645A]" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E6DFD1] rounded-sm shadow-lg z-50 py-1.5 text-xs">
                  {(userFullName || userEmail) && (
                    <div className="px-3.5 py-2 border-b border-[#E6DFD1]">
                      <p className="font-semibold text-[#1C1A17] truncate">
                        {userFullName || 'Invitation Owner'}
                      </p>
                      {userEmail && (
                        <p className="text-[11px] text-[#6B645A] truncate">{userEmail}</p>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onBackToDashboard();
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#FAF9F6] flex items-center space-x-2 text-[#1C1A17]"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#B89452]" />
                    <span>My Invitations (Dashboard)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-red-50 flex items-center space-x-2 text-red-700"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
