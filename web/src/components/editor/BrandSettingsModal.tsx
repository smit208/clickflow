'use client';

import React, { useState } from 'react';
import { Palette, Check, X, Shield, Sparkles, Mail, Link as LinkIcon } from 'lucide-react';
import { DemoProject, PlayerTheme } from '@/types/demo';

interface BrandSettingsModalProps {
  isOpen: boolean;
  project: DemoProject;
  onClose: () => void;
  onSave: (updated: Partial<DemoProject>) => void;
}

const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#06b6d4', // Cyan
  '#ef4444'  // Rose
];

export const BrandSettingsModal: React.FC<BrandSettingsModalProps> = ({
  isOpen,
  project,
  onClose,
  onSave
}) => {
  const [brandColor, setBrandColor] = useState(project.brandColor);
  const [theme, setTheme] = useState<PlayerTheme>(project.theme);
  const [showWatermark, setShowWatermark] = useState(project.showWatermark);

  // CTA settings
  const [ctaEnabled, setCtaEnabled] = useState(project.cta.enabled);
  const [ctaTitle, setCtaTitle] = useState(project.cta.title);
  const [ctaDesc, setCtaDesc] = useState(project.cta.description);
  const [ctaBtnText, setCtaBtnText] = useState(project.cta.buttonText);
  const [ctaBtnUrl, setCtaBtnUrl] = useState(project.cta.buttonUrl);
  const [collectEmail, setCollectEmail] = useState(project.cta.collectEmail);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      brandColor,
      theme,
      showWatermark,
      cta: {
        ...project.cta,
        enabled: ctaEnabled,
        title: ctaTitle,
        description: ctaDesc,
        buttonText: ctaBtnText,
        buttonUrl: ctaBtnUrl,
        collectEmail
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Brand & Player Styling</h3>
              <p className="text-xs text-slate-400">Customize colors, theme, and end-screen lead conversion</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5 max-h-[80vh] overflow-y-auto">
          {/* Brand Color */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 block">
              Primary Brand Accent
            </label>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setBrandColor(color)}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition transform hover:scale-110 shadow-sm"
                    style={{ backgroundColor: color }}
                  >
                    {brandColor === color && <Check className="w-4 h-4 text-white" />}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono outline-none"
              />
            </div>
          </div>

          {/* Player Theme */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 block">
              Player Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'dark', label: 'Dark Slate', bg: '#0f172a' },
                  { id: 'midnight', label: 'Midnight Black', bg: '#05070c' },
                  { id: 'light', label: 'Crisp White', bg: '#f8fafc' }
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
                    theme === t.id
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div
                    className="w-full h-6 rounded border border-slate-700 mb-1"
                    style={{ backgroundColor: t.bg }}
                  />
                  <span className="text-xs font-bold text-white">{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Watermark Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <span className="text-xs font-bold text-white block">ClickFlow Watermark</span>
              <span className="text-[11px] text-slate-400">Display "⚡ Made with ClickFlow" badge</span>
            </div>
            <button
              type="button"
              onClick={() => setShowWatermark(!showWatermark)}
              className={`w-11 h-6 rounded-full transition flex items-center p-1 ${
                showWatermark ? 'bg-indigo-600 justify-end' : 'bg-slate-800 justify-start'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-white shadow-md" />
            </button>
          </div>

          {/* End-Screen Call to Action & Lead Form */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white block">End Screen Call-to-Action</span>
                <span className="text-[11px] text-slate-400">Convert viewers right when they finish the walkthrough</span>
              </div>
              <button
                type="button"
                onClick={() => setCtaEnabled(!ctaEnabled)}
                className={`w-11 h-6 rounded-full transition flex items-center p-1 ${
                  ctaEnabled ? 'bg-indigo-600 justify-end' : 'bg-slate-800 justify-start'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white shadow-md" />
              </button>
            </div>

            {ctaEnabled && (
              <div className="flex flex-col gap-3 pt-2 border-t border-slate-800">
                <div>
                  <span className="text-[11px] text-slate-400 font-medium mb-1 block">CTA Headline</span>
                  <input
                    type="text"
                    value={ctaTitle}
                    onChange={(e) => setCtaTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <span className="text-[11px] text-slate-400 font-medium mb-1 block">Description</span>
                  <input
                    type="text"
                    value={ctaDesc}
                    onChange={(e) => setCtaDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium mb-1 block">Button Text</span>
                    <input
                      type="text"
                      value={ctaBtnText}
                      onChange={(e) => setCtaBtnText(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-400 font-medium mb-1 block">Button Link (URL)</span>
                    <input
                      type="text"
                      value={ctaBtnUrl}
                      onChange={(e) => setCtaBtnUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="collectEmail"
                    checked={collectEmail}
                    onChange={(e) => setCollectEmail(e.target.checked)}
                    className="rounded accent-indigo-500"
                  />
                  <label htmlFor="collectEmail" className="text-xs text-slate-300">
                    Include email lead capture input before button
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            Apply Settings
          </button>
        </div>
      </div>
    </div>
  );
};
