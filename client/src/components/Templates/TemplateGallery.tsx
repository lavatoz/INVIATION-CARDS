import React, { useState, useMemo } from 'react';
import {
  Search,
  Eye,
  Check,
  Sparkles,
  X,
  Monitor,
  Smartphone,
  ArrowRight,
} from 'lucide-react';
import {
  WEDDING_TEMPLATES,
  TEMPLATE_CATEGORIES,
  InvitationTemplateConfig,
  TemplateCategory,
} from '../../data/templates';
import { TemplatePreviewRenderer } from './TemplatePreviewRenderer';

interface TemplateGalleryProps {
  selectedTemplateId?: string | null;
  onSelectTemplate: (template: InvitationTemplateConfig) => void;
  actionLabel?: string;
  showFeaturedOnly?: boolean;
  compactHeader?: boolean;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({
  selectedTemplateId,
  onSelectTemplate,
  actionLabel = 'Use Template',
  showFeaturedOnly = false,
  compactHeader = false,
}) => {
  const [activeCategory, setActiveCategory] = useState<TemplateCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<InvitationTemplateConfig | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  const publishedTemplates = useMemo(
    () => WEDDING_TEMPLATES.filter((t) => t.isPublished && (!showFeaturedOnly || t.featured)),
    [showFeaturedOnly]
  );

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedTemplates.filter((tpl) => {
      const matchesCat = activeCategory === 'All' || tpl.category === activeCategory;
      const matchesSearch =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.tagline.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [publishedTemplates, activeCategory, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Search & Category Filters */}
      {!showFeaturedOnly && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-ivory-surface border border-sand-border rounded-sm p-4">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {TEMPLATE_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-forest text-ivory shadow-sm'
                      : 'bg-ivory border border-sand-border text-charcoal hover:border-forest/50 hover:text-forest'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates (e.g. Kasavu, Minimal)..."
              className="w-full pl-9 pr-3 py-2 bg-ivory border border-sand-border rounded-sm text-xs text-charcoal placeholder-charcoal-muted/70 focus:outline-none focus:border-forest"
            />
          </div>
        </div>
      )}

      {/* Results Grid */}
      {filteredTemplates.length === 0 ? (
        <div className="p-12 text-center bg-ivory-surface border border-dashed border-sand-border rounded-sm space-y-3">
          <p className="font-serif text-xl text-forest">No matching templates found</p>
          <p className="text-xs text-charcoal-muted">
            Try clearing your search or choosing another wedding style category.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-forest text-ivory text-xs uppercase tracking-widest rounded-sm hover:bg-forest-light"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className={`grid grid-cols-1 md:grid-cols-2 ${compactHeader ? 'lg:grid-cols-3' : 'lg:grid-cols-3'} gap-6 sm:gap-8`}>
          {filteredTemplates.map((tpl) => {
            const isSelected = selectedTemplateId === tpl.id;
            return (
              <div
                key={tpl.id}
                className={`group bg-ivory-surface rounded-sm border transition-all duration-300 flex flex-col overflow-hidden shadow-sm hover:shadow-lg ${
                  isSelected
                    ? 'border-forest ring-2 ring-forest/20'
                    : 'border-sand-border hover:border-forest/50'
                }`}
              >
                {/* Live Template Thumbnail */}
                <div
                  onClick={() => {
                    setPreviewDevice('desktop');
                    setPreviewTemplate(tpl);
                  }}
                  className="relative cursor-pointer overflow-hidden border-b border-sand-border bg-ivory"
                >
                  <div className="transition-transform duration-500 group-hover:scale-[1.02]">
                    <TemplatePreviewRenderer template={tpl} mode="thumbnail" />
                  </div>

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {tpl.featured && (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-forest text-ivory text-[10px] uppercase tracking-wider font-semibold shadow-sm">
                        <Sparkles className="w-2.5 h-2.5" />
                        <span>Featured</span>
                      </span>
                    )}
                    {isSelected && (
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] uppercase tracking-wider font-semibold shadow-sm">
                        <Check className="w-2.5 h-2.5" />
                        <span>Selected</span>
                      </span>
                    )}
                  </div>

                  {/* Hover Preview Pill */}
                  <div className="absolute inset-0 bg-charcoal/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="inline-flex items-center space-x-1.5 px-4 py-2 bg-ivory text-forest text-xs uppercase tracking-widest font-semibold rounded-full shadow-md border border-sand-border">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Live Preview</span>
                    </span>
                  </div>
                </div>

                {/* Card Metadata & Actions */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-forest font-semibold px-2 py-0.5 bg-sand/40 border border-sand-border rounded">
                        {tpl.category}
                      </span>
                      <div className="flex items-center space-x-1">
                        {[tpl.palette.primary, tpl.palette.accent, tpl.palette.background].map((hex, i) => (
                          <span
                            key={i}
                            className="w-3 h-3 rounded-full border border-sand-border"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <h3 className="font-serif text-xl font-semibold text-charcoal pt-1">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-charcoal-muted leading-relaxed">
                      {tpl.tagline}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-2 border-t border-sand-border/60">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewDevice('desktop');
                        setPreviewTemplate(tpl);
                      }}
                      className="px-3.5 py-2 bg-ivory border border-sand-border text-charcoal hover:border-forest hover:text-forest text-xs uppercase tracking-wider font-semibold rounded-sm transition-colors flex items-center space-x-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectTemplate(tpl)}
                      className={`flex-1 px-4 py-2 text-xs uppercase tracking-widest font-semibold rounded-sm transition-all flex items-center justify-center space-x-1.5 ${
                        isSelected
                          ? 'bg-emerald-700 text-white'
                          : 'bg-forest text-ivory hover:bg-forest-light shadow-sm'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Selected</span>
                        </>
                      ) : (
                        <>
                          <span>{actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Template Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-charcoal/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
          <div className="bg-ivory border border-sand-border rounded-sm w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Toolbar */}
            <div className="px-4 sm:px-6 py-3.5 bg-ivory-surface border-b border-sand-border flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-forest font-semibold px-2 py-0.5 bg-sand/50 rounded">
                    {previewTemplate.category}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-charcoal">
                    {previewTemplate.name}
                  </h3>
                </div>
                <p className="text-[11px] text-charcoal-muted hidden sm:block">
                  {previewTemplate.tagline}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                {/* Desktop / Mobile Switcher */}
                <div className="inline-flex rounded-sm border border-sand-border bg-ivory p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`px-2.5 py-1 text-xs rounded-sm flex items-center space-x-1 transition-colors ${
                      previewDevice === 'desktop'
                        ? 'bg-forest text-ivory'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`px-2.5 py-1 text-xs rounded-sm flex items-center space-x-1 transition-colors ${
                      previewDevice === 'mobile'
                        ? 'bg-forest text-ivory'
                        : 'text-charcoal-muted hover:text-charcoal'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Mobile</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const chosen = previewTemplate;
                    setPreviewTemplate(null);
                    onSelectTemplate(chosen);
                  }}
                  className="px-4 py-1.5 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light flex items-center space-x-1.5"
                >
                  <span>{actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-1.5 text-charcoal-muted hover:text-charcoal rounded hover:bg-sand/40"
                  title="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Preview Viewport */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-sand/20 flex justify-center">
              <div
                className={`transition-all duration-300 shadow-xl border border-sand-border rounded-sm overflow-hidden bg-white ${
                  previewDevice === 'mobile' ? 'w-full max-w-[375px]' : 'w-full max-w-3xl'
                }`}
              >
                <TemplatePreviewRenderer
                  template={previewTemplate}
                  mode="full"
                  device={previewDevice}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
