import React, { useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  Languages,
  Calendar,
  MapPin,
  Music,
  Users,
  Gift,
  Palette,
  Eye,
  Share2,
  CheckCircle2,
  Camera,
} from 'lucide-react';
import { WEDDING_TEMPLATES, InvitationTemplateConfig } from '../data/templates';
import { TemplatePreviewRenderer } from '../components/Templates/TemplatePreviewRenderer';
import { TemplateGallery } from '../components/Templates/TemplateGallery';

interface LandingPageProps {
  onNavigate: (view: 'landing' | 'login' | 'register' | 'dashboard') => void;
  onSelectTemplateForCreation?: (templateId: string) => void;
  onStartCreation?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onSelectTemplateForCreation,
  onStartCreation,
}) => {
  const featuredTemplates = WEDDING_TEMPLATES.filter((t) => t.featured);
  const [heroTemplateIndex, setHeroTemplateIndex] = useState(0);
  const activeHeroTemplate = featuredTemplates[heroTemplateIndex] || WEDDING_TEMPLATES[0];

  const handleUseTemplate = (template: InvitationTemplateConfig) => {
    if (onSelectTemplateForCreation) {
      onSelectTemplateForCreation(template.id);
    } else {
      localStorage.setItem('pending_template_id', template.id);
      onNavigate('register');
    }
  };

  const handleCreateCta = () => {
    if (onStartCreation) {
      onStartCreation();
    } else {
      onNavigate('register');
    }
  };

  const steps = [
    {
      step: '01',
      title: 'Choose Template',
      desc: 'Browse culturally rich Kerala heritage, botanical, royal, and minimalist layouts.',
      icon: Sparkles,
    },
    {
      step: '02',
      title: 'Customize Design',
      desc: 'Personalize color palettes, serif typography, cover framing, and background music.',
      icon: Palette,
    },
    {
      step: '03',
      title: 'Add Wedding Details',
      desc: 'Enter couple stories, family lineage, event timings, and Google Maps venues in English & Malayalam.',
      icon: Calendar,
    },
    {
      step: '04',
      title: 'Preview Invitation',
      desc: 'Inspect your invitation live across mobile and desktop viewports before publishing.',
      icon: Eye,
    },
    {
      step: '05',
      title: 'Publish & Share',
      desc: 'Go live with a custom link and collect guest attendance, wishes, and gifts effortlessly.',
      icon: Share2,
    },
  ];

  return (
    <div className="pb-20">
      {/* 1. PREMIUM HERO SECTION */}
      <section className="relative overflow-hidden border-b border-sand-border bg-gradient-to-b from-ivory via-ivory to-sand/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-sand/50 border border-sand-border">
                <Sparkles className="w-3.5 h-3.5 text-forest" />
                <span className="text-[11px] uppercase tracking-widest text-forest font-semibold">
                  Bilingual Digital Wedding Invitations
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-serif text-forest tracking-tight leading-[1.08]">
                Craft a timeless{' '}
                <span className="italic font-normal text-charcoal">
                  wedding invitation
                </span>{' '}
                in minutes.
              </h1>

              <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed max-w-xl mx-auto lg:mx-0">
                Choose from designer Kerala heritage, botanical, and modern minimalist templates. Customize in English and Malayalam, preview live on mobile &amp; desktop, and share one elegant link with every guest.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={handleCreateCta}
                  className="w-full sm:w-auto px-7 py-3.5 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all shadow-md flex items-center justify-center space-x-2 border border-forest-dark"
                >
                  <span>Create Your Invitation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="w-full sm:w-auto px-7 py-3.5 bg-ivory text-forest text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-sand/40 transition-all border border-sand-border flex items-center justify-center space-x-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>Explore Templates</span>
                </button>
              </div>

              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-charcoal-muted">
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
                  <span>English &amp; Malayalam</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
                  <span>Live Mobile Preview</span>
                </span>
                <span className="inline-flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
                  <span>Guest RSVP &amp; UPI Gifts</span>
                </span>
              </div>
            </div>

            {/* Right Interactive Wedding Invitation Preview Showcase */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg">
                {/* Switcher Pills Above Preview */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-charcoal-muted">
                    Interactive Preview · {activeHeroTemplate.name}
                  </span>
                  <div className="flex items-center space-x-1.5">
                    {featuredTemplates.map((tpl, idx) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setHeroTemplateIndex(idx)}
                        className={`px-2.5 py-1 text-[10px] font-mono rounded-full border transition-all ${
                          heroTemplateIndex === idx
                            ? 'bg-forest text-ivory border-forest'
                            : 'bg-ivory border-sand-border text-charcoal-muted hover:text-forest'
                        }`}
                      >
                        {idx + 1}. {tpl.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Framed Invitation Card */}
                <div className="rounded-sm border-2 border-sand-border bg-ivory shadow-2xl overflow-hidden">
                  <div className="px-3.5 py-2 bg-ivory-surface border-b border-sand-border flex items-center justify-between">
                    <div className="flex items-center space-x-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-300" />
                    </div>
                    <span className="text-[10px] font-mono text-charcoal-muted truncate">
                      kalyanam.app/invitation/siddharth-and-meenakshi
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUseTemplate(activeHeroTemplate)}
                      className="text-[10px] uppercase tracking-wider font-semibold text-forest hover:underline flex-shrink-0"
                    >
                      Use →
                    </button>
                  </div>

                  <TemplatePreviewRenderer template={activeHeroTemplate} mode="full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TEMPLATE COLLECTION & GALLERY SECTION */}
      <section id="templates" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs uppercase tracking-widest text-forest font-semibold block">
            Curated Design Collection
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif text-charcoal">
            Wedding Invitation Templates
          </h2>
          <p className="text-sm text-charcoal-muted leading-relaxed">
            Every template features a distinct editorial layout, custom ornament framing, and curated typography. Preview any design in desktop or mobile view before selecting.
          </p>
        </div>

        <TemplateGallery
          onSelectTemplate={handleUseTemplate}
          actionLabel="Use This Template"
        />
      </section>

      {/* 3. HOW IT WORKS — 5-STEP WORKFLOW */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="bg-ivory-surface border border-sand-border rounded-sm p-6 sm:p-12 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs uppercase tracking-widest text-forest font-semibold block">
              Effortless Creation Pipeline
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-charcoal">
              From Template to Published in 5 Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="p-5 bg-ivory border border-sand-border rounded-sm space-y-3 relative hover:border-forest/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-forest bg-sand/50 px-2 py-0.5 rounded">
                      STEP {s.step}
                    </span>
                    <Icon className="w-4 h-4 text-forest" />
                  </div>
                  <h3 className="font-serif text-lg font-bold text-charcoal">{s.title}</h3>
                  <p className="text-xs text-charcoal-muted leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleCreateCta}
              className="px-8 py-3.5 bg-forest text-ivory text-xs uppercase tracking-widest font-semibold rounded-sm hover:bg-forest-light transition-all shadow-sm inline-flex items-center space-x-2"
            >
              <span>Start Designing Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. COMPLETE WEDDING SUITE CAPABILITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <span className="text-xs uppercase tracking-widest text-forest font-semibold block">
            Everything Included
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-charcoal">
            Crafted for Real Indian &amp; Kerala Celebrations
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Languages,
              title: 'Bilingual English & Malayalam',
              desc: 'Guests can switch languages anytime—displaying Malayalam and English names, stories, and ceremony details seamlessly.',
            },
            {
              icon: MapPin,
              title: 'Event Schedules & Maps',
              desc: 'Chronological timelines for Haldi, Madhuramveppu, Muhurtham, Nikah, and Reception with direct Google Maps links.',
            },
            {
              icon: Camera,
              title: 'Moments & Photo Gallery',
              desc: 'Compact editorial photo cards with high-resolution lightbox viewing for engagement and pre-wedding memories.',
            },
            {
              icon: Users,
              title: 'Private Guest Attendance',
              desc: 'Collect guest attendance for Bride Side, Groom Side, or Common Friends with private owner analytics and CSV export.',
            },
            {
              icon: Gift,
              title: 'UPI Gift Contributions',
              desc: 'Zero-fee direct UPI QR & YouPI PG V2 gift contributions with real-time reconciliation in your owner ledger.',
            },
            {
              icon: Music,
              title: 'Music & Wedding Partners',
              desc: 'Ambient background music player and dedicated showcase cards for photography, catering, decor, and custom partners.',
            },
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-6 bg-ivory-surface border border-sand-border rounded-sm space-y-2.5 hover:border-forest/40 transition-colors"
              >
                <div className="w-9 h-9 rounded-sm bg-forest/10 flex items-center justify-center text-forest">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-forest">{feat.title}</h3>
                <p className="text-xs text-charcoal-muted leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
