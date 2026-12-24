'use client';

import React, { useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  X,
  Clipboard,
  Layers,
  Sparkles,
  Check
} from 'lucide-react';
import { DemoStep } from '@/types/demo';
import { stripeScreen1, stripeScreen2, stripeScreen3, linearScreen1, linearScreen2 } from '@/lib/sampleScreens';

interface AddStepModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStep: (stepData: Partial<DemoStep>) => void;
  currentStepCount: number;
}

export const AddStepModal: React.FC<AddStepModalProps> = ({
  isOpen,
  onClose,
  onAddStep,
  currentStepCount
}) => {
  const [caption, setCaption] = useState('');
  const [description, setDescription] = useState('');
  const [selectedImage, setSelectedImage] = useState<string>(stripeScreen1);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setSelectedImage(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePasteClipboard = async () => {
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        for (const type of item.types) {
          if (type.startsWith('image/')) {
            const blob = await item.getType(type);
            const reader = new FileReader();
            reader.onload = (ev) => {
              if (typeof ev.target?.result === 'string') {
                setSelectedImage(ev.target.result);
              }
            };
            reader.readAsDataURL(blob);
            return;
          }
        }
      }
      alert('No image found on your clipboard. Take a screenshot (PrintScreen) and try again!');
    } catch {
      alert('Clipboard access permission denied. You can upload an image file instead.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddStep({
      id: 'step_' + Date.now(),
      index: currentStepCount,
      screenshot: selectedImage,
      caption: caption.trim() || `Step ${currentStepCount + 1}`,
      description: description.trim() || 'Click to continue with this action.',
      hotspot: {
        xPercent: 50,
        yPercent: 50,
        radius: 28,
        style: 'beacon'
      },
      tooltipPosition: 'auto',
      zoomScale: 2.1,
      durationSec: 3.5,
      redactions: [],
      voiceoverText: caption.trim() || ''
    });

    onClose();
    setCaption('');
    setDescription('');
  };

  const PRESETS = [
    { label: 'Stripe Overview', img: stripeScreen1 },
    { label: 'Subscription Plan', img: stripeScreen2 },
    { label: 'Invoice Webhook', img: stripeScreen3 },
    { label: 'Linear Sprint Kanban', img: linearScreen1 },
    { label: 'Linear AI Agent', img: linearScreen2 }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm select-none">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Add New Step</h3>
              <p className="text-xs text-slate-400">Upload a screenshot or pick a template screen</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {/* Screenshot Picker */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-2 block">
              Step Screenshot
            </label>

            {/* Preview Box */}
            <div className="relative aspect-video rounded-xl border border-slate-800 bg-slate-950 overflow-hidden mb-3 flex items-center justify-center group">
              <img
                src={selectedImage}
                alt="Step Preview"
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-indigo-500 shadow">
                  <Upload className="w-3.5 h-3.5" />
                  Replace Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Quick Upload / Paste Buttons */}
            <div className="flex items-center gap-2 mb-3">
              <label className="flex-1 cursor-pointer py-2 px-3 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition">
                <Upload className="w-3.5 h-3.5 text-indigo-400" />
                Upload File (PNG, JPG)
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handlePasteClipboard}
                className="flex-1 py-2 px-3 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-950 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <Clipboard className="w-3.5 h-3.5 text-purple-400" />
                Paste from Clipboard
              </button>
            </div>

            {/* Preset Samples */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[10px] text-slate-500 font-semibold uppercase pr-1">Presets:</span>
              {PRESETS.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(p.img)}
                  className={`text-[11px] px-2.5 py-1 rounded-md border flex-shrink-0 transition ${
                    selectedImage === p.img
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300 font-bold'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Caption */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Step Title
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Click 'Publish Application'"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">
              Instruction / Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Choose your target environment and finalize the deployment."
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Add to Walkthrough
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
