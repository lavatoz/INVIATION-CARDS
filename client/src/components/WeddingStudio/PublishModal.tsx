import React, { useState } from 'react';
import {
  Globe,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';
import { copyInvitationLink } from '../../utils/share';

interface PublishModalProps {
  isOpen: boolean;
  isPublished: boolean;
  isPublishing: boolean;
  titleEn: string;
  slug: string;
  groomNameEn: string;
  brideNameEn: string;
  weddingDate: string;
  templateName: string;
  validationErrors: string[];
  onClose: () => void;
  onConfirmPublish: () => Promise<void>;
  onViewPublic?: (slug: string) => void;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  isOpen,
  isPublished,
  isPublishing,
  titleEn,
  slug,
  groomNameEn,
  brideNameEn,
  weddingDate,
  templateName,
  validationErrors,
  onClose,
  onConfirmPublish,
  onViewPublic,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const publicUrl = `${window.location.origin}/invitation/${slug}`;

  const handleCopy = async () => {
    const res = await copyInvitationLink(slug);
    if (res.success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF9F6] border border-[#E6DFD1] rounded-sm max-w-lg w-full p-6 shadow-xl space-y-5 text-[#1C1A17]">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-sm bg-[#B89452]/15 border border-[#B89452]/40 flex items-center justify-center text-[#B89452]">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold">
                {isPublished ? 'Invitation Published & Ready' : 'Publish Wedding Invitation'}
              </h3>
              <p className="text-xs text-[#6B645A]">
                {isPublished
                  ? 'Your latest changes can be synced live or shared with guests.'
                  : 'Review your invitation summary before making it live.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#6B645A] hover:text-[#1C1A17]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-sm text-xs text-red-900 space-y-1">
            <div className="flex items-center space-x-1.5 font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Please complete these required fields before publishing:</span>
            </div>
            <ul className="list-disc pl-5 space-y-0.5">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Final Preview Summary */}
        <div className="bg-white border border-[#E6DFD1] rounded-sm p-4 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#6B645A]">Invitation Title</span>
            <span className="font-semibold text-[#1C1A17]">{titleEn || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B645A]">Couple</span>
            <span className="font-semibold text-[#1C1A17]">
              {groomNameEn || 'Groom'} & {brideNameEn || 'Bride'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B645A]">Wedding Date</span>
            <span className="font-mono text-[#1C1A17]">
              {weddingDate || 'Not set'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B645A]">Selected Template</span>
            <span className="font-medium text-[#B89452]">{templateName}</span>
          </div>
        </div>

        {/* Public URL & Share actions */}
        {isPublished && slug && (
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-sm space-y-3">
            <div className="flex items-center space-x-2 text-emerald-900 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Your wedding website is live!</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={publicUrl}
                className="flex-1 px-2.5 py-1.5 bg-white border border-emerald-200 rounded-sm text-xs font-mono text-[#1C1A17]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 bg-[#1C1A17] text-[#FAF9F6] text-xs font-semibold rounded-sm inline-flex items-center space-x-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>
            {onViewPublic && (
              <button
                type="button"
                onClick={() => onViewPublic(slug)}
                className="w-full py-2 border border-emerald-700/30 bg-white text-emerald-950 text-xs uppercase tracking-wider font-semibold rounded-sm hover:bg-emerald-50 inline-flex items-center justify-center space-x-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>View Public Invitation</span>
              </button>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-[#E6DFD1] bg-white text-[#1C1A17] text-xs uppercase tracking-wider font-semibold rounded-sm hover:bg-[#FAF9F6]"
          >
            Continue in Studio
          </button>
          <button
            type="button"
            onClick={onConfirmPublish}
            disabled={isPublishing || validationErrors.length > 0}
            className="px-5 py-2 bg-[#B89452] hover:bg-[#a68446] text-white text-xs uppercase tracking-wider font-semibold rounded-sm transition-all inline-flex items-center space-x-1.5 disabled:opacity-50"
          >
            {isPublishing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>
              {isPublishing
                ? 'Publishing...'
                : isPublished
                ? 'Save & Update Live'
                : 'Publish Invitation'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
