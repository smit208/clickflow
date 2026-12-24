'use client';

import React, { useState } from 'react';
import {
  Share2,
  Code,
  Copy,
  Check,
  ExternalLink,
  X,
  Laptop,
  Smartphone,
  Sparkles
} from 'lucide-react';
import { DemoProject } from '@/types/demo';

interface ShareEmbedModalProps {
  isOpen: boolean;
  project: DemoProject;
  onClose: () => void;
}

export const ShareEmbedModal: React.FC<ShareEmbedModalProps> = ({
  isOpen,
  project,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'link' | 'iframe' | 'button'>('link');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedIframe, setCopiedIframe] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const shareUrl = `${origin}/demo/${project.id}`;
  const embedUrl = `${origin}/embed/${project.id}`;

  const iframeCode = `<iframe
  src="${embedUrl}"
  width="100%"
  height="640"
  frameborder="0"
  allow="fullscreen"
  style="border-radius: 14px; box-shadow: 0 12px 36px rgba(0,0,0,0.3); border: 1px solid #1e293b;"
></iframe>`;

  const buttonSnippet = `<!-- ClickFlow Interactive Demo Modal Trigger -->
<button
  onclick="window.open('${shareUrl}', 'ClickFlowDemo', 'width=1100,height=750,resizable=yes')"
  style="background: ${project.brandColor}; color: white; padding: 12px 24px; border-radius: 8px; font-weight: 700; border: none; cursor: pointer;"
>
  ⚡ Take Interactive Product Tour
</button>`;

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Share & Embed Demo</h3>
              <p className="text-xs text-slate-400">Embed on your landing page or share directly</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-slate-800/60 pb-3">
          <button
            onClick={() => setActiveTab('link')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'link'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Shareable Link
          </button>
          <button
            onClick={() => setActiveTab('iframe')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'iframe'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Responsive Iframe
          </button>
          <button
            onClick={() => setActiveTab('button')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'button'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Modal Button Snippet
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 flex flex-col gap-4">
          {activeTab === 'link' && (
            <div className="flex flex-col gap-3">
              <label className="text-xs font-semibold text-slate-300">
                Direct Walkthrough Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 font-mono outline-none"
                />
                <button
                  onClick={() => copyToClipboard(shareUrl, setCopiedLink)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition flex items-center gap-1.5 flex-shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Ideal for Twitter/X launches, LinkedIn posts, client proposals, and emails.
                </span>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                >
                  <span>Open Page</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {activeTab === 'iframe' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  HTML Embed Code (Paste into Framer, Webflow, WordPress or React)
                </label>
                <button
                  onClick={() => copyToClipboard(iframeCode, setCopiedIframe)}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  {copiedIframe ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedIframe ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
                {iframeCode}
              </pre>

              <p className="text-[11px] text-slate-400">
                Responsive 16:9 player with full touch and keyboard navigation built-in.
              </p>
            </div>
          )}

          {activeTab === 'button' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Interactive Popup Button Snippet
                </label>
                <button
                  onClick={() => copyToClipboard(buttonSnippet, setCopiedScript)}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedScript ? 'Copied!' : 'Copy Button'}</span>
                </button>
              </div>

              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed">
                {buttonSnippet}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
