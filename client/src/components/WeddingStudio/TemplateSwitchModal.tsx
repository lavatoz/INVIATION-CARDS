import React from 'react';
import { AlertCircle, Sparkles, X } from 'lucide-react';
import { InvitationTemplateConfig } from '../../data/templates';

interface TemplateSwitchModalProps {
  isOpen: boolean;
  currentTemplate: InvitationTemplateConfig;
  targetTemplate: InvitationTemplateConfig | null;
  hasCustomDesignOverrides: boolean;
  onCancel: () => void;
  onConfirmKeepOverrides: () => void;
  onConfirmUseTemplateDefaults: () => void;
}

export const TemplateSwitchModal: React.FC<TemplateSwitchModalProps> = ({
  isOpen,
  currentTemplate,
  targetTemplate,
  hasCustomDesignOverrides,
  onCancel,
  onConfirmKeepOverrides,
  onConfirmUseTemplateDefaults,
}) => {
  if (!isOpen || !targetTemplate) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm max-w-lg w-full p-6 shadow-xl space-y-5 text-[#1C1A17]">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-sm bg-[#B89452]/15 border border-[#B89452]/40 flex items-center justify-center text-[#B89452]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold">
                Switch to {targetTemplate.name}?
              </h3>
              <p className="text-[11px] text-[#6B645A]">
                Replacing {currentTemplate.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 text-[#6B645A] hover:text-[#1C1A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 bg-white border border-[#E6DFD1] rounded-sm text-xs space-y-2 leading-relaxed">
          <p className="font-medium text-[#1C1A17]">
            All of your wedding data is 100% preserved:
          </p>
          <p className="text-[#6B645A]">
            Couple names, Malayalam content, family lineage, events, venues, photos, gift settings, sponsors, and guest registrations will never be deleted or overwritten.
          </p>
          {hasCustomDesignOverrides && (
            <div className="pt-2 border-t border-[#E6DFD1] flex items-start space-x-2 text-amber-900">
              <AlertCircle className="w-4 h-4 text-[#B89452] flex-shrink-0 mt-0.5" />
              <span>
                You currently have custom accent colour, font pairing, or section order settings that differ from <strong>{targetTemplate.name}</strong>'s defaults. Choose how to apply them below.
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-[#E6DFD1] bg-white text-[#1C1A17] text-xs uppercase tracking-wider font-semibold rounded-sm hover:bg-[#FAF9F6]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirmKeepOverrides}
            className="px-4 py-2 border border-[#1C1A17] bg-white text-[#1C1A17] text-xs uppercase tracking-wider font-semibold rounded-sm hover:bg-[#FAF9F6]"
          >
            Keep My Custom Colours & Order
          </button>
          <button
            type="button"
            onClick={onConfirmUseTemplateDefaults}
            className="px-4 py-2 bg-[#1C1A17] text-[#FAF9F6] text-xs uppercase tracking-wider font-semibold rounded-sm hover:opacity-90"
          >
            Apply Template Style
          </button>
        </div>
      </div>
    </div>
  );
};
