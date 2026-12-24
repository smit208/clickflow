'use client';

import React from 'react';
import { Plus, Trash2, Copy, MoveLeft, MoveRight, Sparkles } from 'lucide-react';
import { DemoStep } from '@/types/demo';

interface SlideReelProps {
  steps: DemoStep[];
  activeStepIndex: number;
  onSelectStep: (index: number) => void;
  onAddStep: () => void;
  onAddOutroStep?: () => void;
  onDeleteStep: (index: number) => void;
  onDuplicateStep: (index: number) => void;
  onMoveStep: (fromIndex: number, toIndex: number) => void;
}

export const SlideReel: React.FC<SlideReelProps> = ({
  steps,
  activeStepIndex,
  onSelectStep,
  onAddStep,
  onAddOutroStep,
  onDeleteStep,
  onDuplicateStep,
  onMoveStep
}) => {
  return (
    <div className="h-32 bg-slate-950/90 border-t border-slate-800 px-4 flex items-center gap-3 overflow-x-auto select-none py-2">
      {steps.map((step, idx) => {
        const isActive = idx === activeStepIndex;
        return (
          <div
            key={step.id}
            onClick={() => onSelectStep(idx)}
            className={`group relative flex-shrink-0 w-44 h-24 rounded-xl border transition-all cursor-pointer overflow-hidden flex flex-col justify-between ${
              isActive
                ? 'border-indigo-500 bg-slate-900 shadow-lg shadow-indigo-500/20 ring-2 ring-indigo-500/40'
                : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/60'
            }`}
          >
            {/* Step Thumbnail */}
            <div className="relative w-full h-16 bg-slate-900 overflow-hidden">
              <img
                src={step.screenshot}
                alt={step.caption}
                className="w-full h-full object-cover object-top opacity-85 group-hover:opacity-100 transition"
              />

              {/* Hotspot Beacon Marker Indicator on Thumbnail */}
              <div
                className="absolute w-3 h-3 rounded-full bg-indigo-500 border border-white -translate-x-1/2 -translate-y-1/2 shadow-sm"
                style={{
                  left: `${step.hotspot.xPercent}%`,
                  top: `${step.hotspot.yPercent}%`
                }}
              />

              {/* Step Index & Type Badge */}
              <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                <span className="px-1.5 py-0.5 rounded bg-slate-950/80 backdrop-blur-sm text-[10px] font-bold text-slate-300">
                  {idx + 1}
                </span>
                {step.isScrollStep && (
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/30 text-cyan-300 border border-cyan-400/30 text-[8px] font-bold tracking-wider">
                    SCROLL
                  </span>
                )}
                {step.isOutroStep && (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 text-[8px] font-bold tracking-wider">
                    OUTRO
                  </span>
                )}
              </div>

              {/* Hover Actions: Reorder, Clone, Delete */}
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5">
                {idx > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveStep(idx, idx - 1);
                    }}
                    className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                    title="Move Left"
                  >
                    <MoveLeft className="w-3 h-3" />
                  </button>
                )}

                {idx < steps.length - 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveStep(idx, idx + 1);
                    }}
                    className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                    title="Move Right"
                  >
                    <MoveRight className="w-3 h-3" />
                  </button>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicateStep(idx);
                  }}
                  className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
                  title="Duplicate Step"
                >
                  <Copy className="w-3 h-3" />
                </button>

                {steps.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteStep(idx);
                    }}
                    className="p-1 rounded bg-red-950/60 text-red-400 hover:text-red-200 hover:bg-red-900/80"
                    title="Delete Step"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Caption snippet */}
            <div className="px-2 py-1 bg-slate-900/90 flex items-center justify-between border-t border-slate-800/60">
              <span className="text-[11px] font-medium text-slate-300 truncate w-32">
                {step.caption}
              </span>
              <span className="text-[9px] text-slate-500 font-mono">
                {step.durationSec}s
              </span>
            </div>
          </div>
        );
      })}

      {/* Add Step Card */}
      <button
        onClick={onAddStep}
        className="flex-shrink-0 w-28 h-24 rounded-xl border border-dashed border-slate-800 hover:border-indigo-500/60 bg-slate-900/30 hover:bg-indigo-500/5 text-slate-400 hover:text-indigo-400 flex flex-col items-center justify-center gap-1.5 transition text-xs font-semibold group"
      >
        <div className="w-7 h-7 rounded-full bg-slate-800 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition">
          <Plus className="w-4 h-4" />
        </div>
        <span>Add Step</span>
      </button>

      {/* Add Final Outro / Result Showcase Card */}
      {onAddOutroStep && (
        <button
          onClick={onAddOutroStep}
          className="flex-shrink-0 w-32 h-24 rounded-xl border border-dashed border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-400 flex flex-col items-center justify-center gap-1.5 transition text-xs font-semibold group"
          title="Add a final completion showcase step so the last destination page is proudly shown"
        >
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition">
            <Sparkles className="w-4 h-4" />
          </div>
          <span>+ Final Result</span>
        </button>
      )}
    </div>
  );
};
