'use client';

import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Volume2,
  Sliders,
  ZoomIn,
  Clock,
  Eye,
  EyeOff,
  Type,
  Square,
  HelpCircle,
  Wand2,
  Check,
  Crosshair,
  Ghost,
  ShieldAlert,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Move,
  ClipboardPaste
} from 'lucide-react';
import { DemoStep, HotspotStyle, TooltipPosition } from '@/types/demo';
import { sound } from '@/lib/sound';
import { generateSmartSuggestions, ScriptSuggestion } from '@/lib/aiScript';

interface StepPropertiesPanelProps {
  step: DemoStep;
  totalSteps: number;
  brandColor: string;
  onUpdateStep: (updated: Partial<DemoStep>) => void;
  isRedactionMode: boolean;
  setIsRedactionMode: (val: boolean) => void;
  showTooltipPreview: boolean;
  setShowTooltipPreview: (val: boolean) => void;
  ghostMode: boolean;
  setGhostMode: (val: boolean) => void;
}

export const StepPropertiesPanel: React.FC<StepPropertiesPanelProps> = ({
  step,
  totalSteps,
  brandColor,
  onUpdateStep,
  isRedactionMode,
  setIsRedactionMode,
  showTooltipPreview,
  setShowTooltipPreview,
  ghostMode,
  setGhostMode
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<ScriptSuggestion[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const dataUrl = loadEvent.target?.result as string;
      if (dataUrl) {
        onUpdateStep({ screenshot: dataUrl });
        sound.playClick();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTestAudio = async () => {
    const rawCap = (step.caption || '').trim();
    const rawDesc = (step.description || '').trim();
    let textToSpeak = (step.voiceoverText || '').trim();
    if (!textToSpeak) {
      if (rawCap && rawDesc) {
        if (rawCap.toLowerCase() === rawDesc.toLowerCase()) {
          textToSpeak = rawCap;
        } else if (rawDesc.toLowerCase().startsWith(rawCap.toLowerCase())) {
          textToSpeak = rawDesc;
        } else {
          textToSpeak = `${rawCap}. ${rawDesc}`;
        }
      } else {
        textToSpeak = rawCap || rawDesc;
      }
    }
    if (!textToSpeak) return;

    if (isPlayingAudio) {
      sound.stopSpeaking();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    try {
      await sound.speakNarration(textToSpeak);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  const handleGenerateAi = () => {
    sound.playClick();
    const results = generateSmartSuggestions(step.caption, step.index, totalSteps);
    setSuggestions(results);
    setShowAiSuggestions(true);
  };

  const applySuggestion = (s: ScriptSuggestion) => {
    sound.playClick();
    onUpdateStep({
      caption: s.title,
      description: s.description,
      voiceoverText: s.voiceover
    });
    setShowAiSuggestions(false);
  };

  return (
    <aside className="w-80 h-full bg-slate-900/90 border-l border-slate-800 p-4 overflow-y-auto select-none flex flex-col gap-5 text-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-bold text-sm text-white">Step Inspector</h3>
          <p className="text-[11px] text-slate-400">
            Step {step.index + 1} of {totalSteps}
          </p>
        </div>
        <div
          className="w-3 h-3 rounded-full shadow-sm"
          style={{ backgroundColor: brandColor }}
        />
      </div>

      {/* 1. Caption & Instructions */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5 text-indigo-400" />
            Annotation & Caption
          </label>

          {/* AI Magic Button */}
          <button
            onClick={handleGenerateAi}
            className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/20 transition"
            title="Generate high-converting launch copy with AI"
          >
            <Wand2 className="w-3 h-3 text-indigo-400" />
            <span>AI Enhance</span>
          </button>
        </div>

        {/* AI Suggestions Dropdown Cards */}
        {showAiSuggestions && (
          <div className="p-2.5 rounded-xl bg-slate-950 border border-indigo-500/30 flex flex-col gap-2 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between text-[10px] font-bold text-indigo-400">
              <span>Choose AI Copy Style:</span>
              <button
                onClick={() => setShowAiSuggestions(false)}
                className="text-slate-500 hover:text-white"
              >
                ✕
              </button>
            </div>
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => applySuggestion(s)}
                className="p-2 rounded-lg bg-slate-900 hover:bg-indigo-950/60 border border-slate-800 hover:border-indigo-500/40 text-left transition flex flex-col gap-1 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-indigo-400">
                    {s.style}
                  </span>
                  <span className="text-[10px] text-slate-500 group-hover:text-indigo-300 flex items-center gap-0.5">
                    Apply <Check className="w-2.5 h-2.5" />
                  </span>
                </div>
                <span className="text-xs font-semibold text-white truncate">{s.title}</span>
                <span className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                  {s.description}
                </span>
              </button>
            ))}
          </div>
        )}

        <div>
          <span className="text-[11px] text-slate-400 font-medium mb-1 block">Title</span>
          <input
            type="text"
            value={step.caption}
            onChange={(e) => onUpdateStep({ caption: e.target.value })}
            placeholder="e.g. Click New Subscription"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
          />
        </div>

        <div>
          <span className="text-[11px] text-slate-400 font-medium mb-1 block">Description</span>
          <textarea
            value={step.description}
            onChange={(e) => onUpdateStep({ description: e.target.value })}
            placeholder="e.g. Choose Sarah Connor and select the Pro Scale tier."
            rows={3}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none resize-none leading-relaxed"
          />
        </div>

        <div>
          <span className="text-[11px] text-slate-400 font-medium mb-1 block">Button Label</span>
          <input
            type="text"
            value={step.ctaText || 'Next'}
            onChange={(e) => onUpdateStep({ ctaText: e.target.value })}
            placeholder="Next"
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* 2. Hotspot Beacon Style */}
      <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          Hotspot Style
        </label>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'beacon', label: 'Radar Beacon', desc: 'Concentric pulse' },
              { id: 'glow', label: 'Glow Ring', desc: 'Radiant shadow' },
              { id: 'spotlight', label: 'Spotlight', desc: 'Dims rest of app' },
              { id: 'target', label: 'Target Scope', desc: 'Precision crosshair' },
              { id: 'minimal', label: 'Minimal Dot', desc: 'Clean dot pin' }
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              onClick={() => {
                sound.playClick();
                onUpdateStep({ hotspot: { ...step.hotspot, style: st.id as HotspotStyle } });
              }}
              className={`p-2 rounded-lg border text-left transition flex flex-col ${
                step.hotspot.style === st.id
                  ? 'border-indigo-500 bg-indigo-500/10 text-white'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-semibold">{st.label}</span>
              <span className="text-[10px] text-slate-500">{st.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2.5 Precise Beacon Coordinates & Micro-Stepping */}
      <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
            Cursor & Target Position
          </label>
          <span className="text-[10px] text-indigo-400 font-mono font-semibold">
            {step.hotspot.xPercent}% · {step.hotspot.yPercent}%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 focus-within:border-indigo-500 transition">
            <span className="text-[11px] font-mono text-slate-500 font-semibold">X:</span>
            <input
              type="number"
              min="0.5"
              max="99.5"
              step="0.2"
              value={step.hotspot.xPercent}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 0;
                onUpdateStep({
                  hotspot: { ...step.hotspot, xPercent: parseFloat(Math.max(0.5, Math.min(99.5, val)).toFixed(1)) }
                });
              }}
              className="w-full bg-transparent text-xs text-white outline-none font-mono"
            />
            <span className="text-[10px] text-slate-500">%</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 focus-within:border-indigo-500 transition">
            <span className="text-[11px] font-mono text-slate-500 font-semibold">Y:</span>
            <input
              type="number"
              min="0.5"
              max="99.5"
              step="0.2"
              value={step.hotspot.yPercent}
              onChange={(e) => {
                const val = parseFloat(e.target.value) || 0;
                onUpdateStep({
                  hotspot: { ...step.hotspot, yPercent: parseFloat(Math.max(0.5, Math.min(99.5, val)).toFixed(1)) }
                });
              }}
              className="w-full bg-transparent text-xs text-white outline-none font-mono"
            />
            <span className="text-[10px] text-slate-500">%</span>
          </div>
        </div>

        {/* Micro-Stepping D-Pad Nudge Buttons */}
        <div className="flex items-center justify-between gap-1 pt-1">
          <button
            onClick={() => {
              const nx = Math.max(0.5, step.hotspot.xPercent - 0.5);
              onUpdateStep({ hotspot: { ...step.hotspot, xPercent: parseFloat(nx.toFixed(1)) } });
              sound.playClick();
            }}
            className="flex-1 py-1 rounded bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[10px] font-mono text-slate-400 hover:text-white transition text-center"
            title="Nudge Left (0.5%)"
          >
            ← -0.5%
          </button>
          <button
            onClick={() => {
              const nx = Math.min(99.5, step.hotspot.xPercent + 0.5);
              onUpdateStep({ hotspot: { ...step.hotspot, xPercent: parseFloat(nx.toFixed(1)) } });
              sound.playClick();
            }}
            className="flex-1 py-1 rounded bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[10px] font-mono text-slate-400 hover:text-white transition text-center"
            title="Nudge Right (0.5%)"
          >
            → +0.5%
          </button>
          <button
            onClick={() => {
              const ny = Math.max(0.5, step.hotspot.yPercent - 0.5);
              onUpdateStep({ hotspot: { ...step.hotspot, yPercent: parseFloat(ny.toFixed(1)) } });
              sound.playClick();
            }}
            className="flex-1 py-1 rounded bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[10px] font-mono text-slate-400 hover:text-white transition text-center"
            title="Nudge Up (0.5%)"
          >
            ↑ -0.5%
          </button>
          <button
            onClick={() => {
              const ny = Math.min(99.5, step.hotspot.yPercent + 0.5);
              onUpdateStep({ hotspot: { ...step.hotspot, yPercent: parseFloat(ny.toFixed(1)) } });
              sound.playClick();
            }}
            className="flex-1 py-1 rounded bg-slate-950 border border-slate-800 hover:border-indigo-500/50 text-[10px] font-mono text-slate-400 hover:text-white transition text-center"
            title="Nudge Down (0.5%)"
          >
            ↓ +0.5%
          </button>
        </div>
      </div>

      {/* 2.8 Screenshot & Scroll Framing Adjustment */}
      <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
            Screenshot & Scroll Framing
          </label>
          {step.panOffsetY !== undefined && step.panOffsetY !== 0 && (
            <span className="text-[10px] text-cyan-400 font-mono font-semibold">
              Pan: {step.panOffsetY > 0 ? `+${step.panOffsetY}%` : `${step.panOffsetY}%`}
            </span>
          )}
        </div>

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          className="hidden"
        />

        {/* Replace & Paste Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition"
            title="Upload a clean screenshot to replace this step's image"
          >
            <Upload className="w-3.5 h-3.5 text-indigo-400" />
            <span>Replace File</span>
          </button>

          <button
            onClick={() => {
              navigator.clipboard?.read().then(async (items) => {
                for (const item of items) {
                  const type = item.types.find((t) => t.startsWith('image/'));
                  if (type) {
                    const blob = await item.getType(type);
                    const reader = new FileReader();
                    reader.onload = (loadEvt) => {
                      const dataUrl = loadEvt.target?.result as string;
                      if (dataUrl) {
                        onUpdateStep({ screenshot: dataUrl });
                        sound.playClick();
                      }
                    };
                    reader.readAsDataURL(blob);
                    break;
                  }
                }
              }).catch(() => {
                alert('Please press Ctrl+V directly on the canvas to paste an image!');
              });
            }}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition"
            title="Paste image directly from clipboard (Key Ctrl+V)"
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-emerald-400" />
            <span>Paste (Ctrl+V)</span>
          </button>
        </div>

        {/* Step Action Mode: Click Action vs Scroll Showcase */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950/80 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              onUpdateStep({
                isScrollStep: false,
                hotspot: { ...step.hotspot, style: step.hotspot.style === 'none' ? 'beacon' : step.hotspot.style }
              });
              sound.playClick();
            }}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1.5 ${
              !step.isScrollStep
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Crosshair className="w-3 h-3" />
            Click Action
          </button>
          <button
            onClick={() => {
              onUpdateStep({
                isScrollStep: true,
                scrollGlide: true,
                hotspot: { ...step.hotspot, style: 'none' }
              });
              sound.playClick();
            }}
            className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1.5 ${
              step.isScrollStep
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Move className="w-3 h-3" />
            Scroll Showcase
          </button>
        </div>

        {/* Vertical Pan / Scroll Offset slider */}
        <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 flex items-center gap-1">
              <Move className="w-3 h-3 text-cyan-400" /> Page Anchor & Scroll Framing
            </span>
            <span className="text-cyan-400 font-mono font-bold">
              {step.panOffsetY || 0}%
            </span>
          </div>
          <input
            type="range"
            min="-80"
            max="40"
            step="1"
            value={step.panOffsetY || 0}
            onChange={(e) => onUpdateStep({ panOffsetY: parseInt(e.target.value, 10) })}
            className="w-full accent-cyan-500 cursor-pointer"
          />
          <div className="flex items-center justify-between gap-1 text-[10px]">
            <button
              onClick={() => {
                onUpdateStep({ panOffsetY: 0, scrollAnchor: 'top' });
                sound.playClick();
              }}
              className={`px-2 py-0.5 rounded border transition flex items-center gap-1 ${
                (step.panOffsetY || 0) === 0
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Reset vertical framing to top"
            >
              <RefreshCw className="w-2.5 h-2.5" />
              Anchor Top
            </button>
            <button
              onClick={() => {
                const autoPan = -Math.max(0, Math.min(75, Math.round((step.hotspot.yPercent - 35))));
                onUpdateStep({ panOffsetY: autoPan, scrollGlide: true, scrollAnchor: 'target' });
                sound.playClick();
              }}
              className={`px-2 py-0.5 rounded border transition flex items-center gap-1 ${
                step.panOffsetY !== 0 && step.panOffsetY !== -25 && step.panOffsetY !== -55
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Automatically center the vertical framing on the clicked hotspot button"
            >
              <Crosshair className="w-2.5 h-2.5 text-cyan-400" />
              Focus Target
            </button>
            <button
              onClick={() => {
                onUpdateStep({ panOffsetY: -30, scrollGlide: true, scrollAnchor: 'mid' });
                sound.playClick();
              }}
              className={`px-2 py-0.5 rounded border transition ${
                step.panOffsetY === -30
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Scroll to mid section"
            >
              Anchor Mid
            </button>
            <button
              onClick={() => {
                onUpdateStep({ panOffsetY: -60, scrollGlide: true, scrollAnchor: 'bottom' });
                sound.playClick();
              }}
              className={`px-2 py-0.5 rounded border transition ${
                step.panOffsetY === -60
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title="Scroll to deep section"
            >
              Anchor Deep
            </button>
          </div>

          {/* Cinematic Scroll Glide Toggle */}
          <button
            onClick={() => {
              sound.playClick();
              onUpdateStep({ scrollGlide: !step.scrollGlide });
            }}
            className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition ${
              step.scrollGlide ?? (step.panOffsetY !== undefined && step.panOffsetY < 0)
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
            title="Video camera smoothly glides down the page from the top like a real recording before focusing on the button"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Smooth Video Scroll Glide</span>
            </span>
            <span className="text-[10px] uppercase font-bold font-mono">
              {(step.scrollGlide ?? (step.panOffsetY !== undefined && step.panOffsetY < 0)) ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* 3. Tooltip Pop-up & Preview Controls */}
      <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-indigo-400" />
            Tooltip Pop-up
          </label>
          <span className="text-[10px] text-slate-500 font-mono">Key [H] to toggle</span>
        </div>

        {/* Position pills */}
        <div className="grid grid-cols-6 gap-1">
          {(['auto', 'top', 'bottom', 'left', 'right', 'none'] as TooltipPosition[]).map((pos) => (
            <button
              key={pos}
              onClick={() => {
                sound.playKeyboardTick();
                onUpdateStep({ tooltipPosition: pos });
              }}
              className={`py-1.5 rounded text-center text-xs font-semibold capitalize transition ${
                step.tooltipPosition === pos
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-950 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {pos === 'none' ? 'Hide' : pos}
            </button>
          ))}
        </div>

        {/* Visibility and Ghost Toggles */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => setShowTooltipPreview(!showTooltipPreview)}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition border ${
              showTooltipPreview
                ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
            title="Toggle Pop-up Preview visibility while editing (Key H)"
          >
            {showTooltipPreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showTooltipPreview ? 'Pop-up: Visible' : 'Pop-up: Hidden'}</span>
          </button>

          <button
            onClick={() => setGhostMode(!ghostMode)}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition border ${
              ghostMode
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
            title="Ghost Mode makes pop-up semi-transparent so you can see behind it (Key G)"
          >
            <Ghost className="w-3.5 h-3.5" />
            <span>{ghostMode ? 'Ghost: On' : 'Ghost: Off'}</span>
          </button>
        </div>
      </div>

      {/* 3.5 Sensitive Data Blur (Redaction) */}
      <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            Sensitive Data Blur
          </label>
          {step.redactions && step.redactions.length > 0 && (
            <span className="text-[10px] text-amber-400 font-mono font-semibold">
              {step.redactions.length} blurred
            </span>
          )}
        </div>

        <button
          onClick={() => {
            sound.playClick();
            setIsRedactionMode(!isRedactionMode);
          }}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition border ${
            isRedactionMode
              ? 'bg-amber-500/20 text-amber-300 border-amber-500 shadow-sm animate-pulse'
              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>{isRedactionMode ? 'Drawing Blur Mask (Click & Drag)' : 'Blur Sensitive Data'}</span>
        </button>

        {/* Existing Redactions list */}
        {step.redactions && step.redactions.length > 0 && (
          <div className="flex flex-col gap-1.5 mt-1 max-h-28 overflow-y-auto pr-1">
            {step.redactions.map((r, idx) => (
              <div
                key={r.id}
                className="flex items-center justify-between bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800/80 text-[11px]"
              >
                <span className="font-mono text-slate-400">
                  Mask #{idx + 1} ({r.width}% × {r.height}%)
                </span>
                <button
                  onClick={() => {
                    onUpdateStep({
                      redactions: step.redactions.filter((b) => b.id !== r.id)
                    });
                  }}
                  className="text-slate-500 hover:text-red-400 transition"
                  title="Remove Mask"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Launch Video Controls: Zoom & Timing */}
      <div className="flex flex-col gap-3 pt-2 border-t border-slate-800">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-indigo-400" />
          Launch Video Auto-Zoom
        </label>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400 flex items-center gap-1">
              <ZoomIn className="w-3 h-3" /> Camera Zoom
            </span>
            <span className="text-indigo-400 font-mono font-bold">
              {step.zoomScale || 2.1}x
            </span>
          </div>
          <input
            type="range"
            min="1.2"
            max="3.0"
            step="0.1"
            value={step.zoomScale || 2.1}
            onChange={(e) => onUpdateStep({ zoomScale: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Step Duration
            </span>
            <span className="text-indigo-400 font-mono font-bold">
              {step.durationSec || 3.5}s
            </span>
          </div>
          <input
            type="range"
            min="2.0"
            max="7.0"
            step="0.5"
            value={step.durationSec || 3.5}
            onChange={(e) => onUpdateStep({ durationSec: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>
      </div>

      {/* 5. Voiceover / Narration Script */}
      <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
          Voiceover & AI Speech
        </label>

        <textarea
          value={step.voiceoverText || ''}
          onChange={(e) => onUpdateStep({ voiceoverText: e.target.value })}
          placeholder="Script read by AI during this step..."
          rows={2}
          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none resize-none leading-relaxed"
        />

        <button
          onClick={handleTestAudio}
          className={`flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg text-xs font-semibold transition ${
            isPlayingAudio
              ? 'bg-amber-600 text-white animate-pulse'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>{isPlayingAudio ? 'Speaking... (Click to stop)' : 'Preview Voice Narration'}</span>
        </button>
      </div>
    </aside>
  );
};
