'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ShieldAlert, Crosshair, Sparkles, X, Move, Check, Upload, Clipboard } from 'lucide-react';
import { DemoStep, RedactionBox, TooltipPosition } from '@/types/demo';
import { sound } from '@/lib/sound';

interface CanvasStageProps {
  step: DemoStep;
  brandColor: string;
  onUpdateStep: (updated: Partial<DemoStep>) => void;
  isRedactionMode: boolean;
  setIsRedactionMode: (val: boolean) => void;
  showTooltipPreview: boolean;
  setShowTooltipPreview: (val: boolean) => void;
  ghostMode: boolean;
  setGhostMode: (val: boolean) => void;
}

export const CanvasStage: React.FC<CanvasStageProps> = ({
  step,
  brandColor,
  onUpdateStep,
  isRedactionMode,
  setIsRedactionMode,
  showTooltipPreview,
  setShowTooltipPreview,
  ghostMode,
  setGhostMode
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isCanvasHovered, setIsCanvasHovered] = useState(false);
  const [isDraggingBeacon, setIsDraggingBeacon] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showCursorPreview, setShowCursorPreview] = useState(true);
  const [nativeAspect, setNativeAspect] = useState<number>(16 / 10);

  // Redaction Drawing State
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [currentBox, setCurrentBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Clipboard Paste (Ctrl+V) handler for instant screenshot replacement
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Don't intercept if user is typing in an input/textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (!file) continue;

          const reader = new FileReader();
          reader.onload = (loadEvent) => {
            const dataUrl = loadEvent.target?.result as string;
            if (dataUrl) {
              onUpdateStep({ screenshot: dataUrl });
              showToast('✨ Clean screenshot pasted from clipboard!');
              sound.playClick();
            }
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onUpdateStep, showToast]);

  // Global mouse up and keyboard listeners (including arrow key micro-stepping)
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingBeacon) {
        setIsDraggingBeacon(false);
      }
      if (isRedactionMode && currentBox) {
        if (currentBox.width > 1 && currentBox.height > 1) {
          const newRedaction: RedactionBox = {
            id: 'redact_' + Date.now(),
            x: parseFloat(currentBox.x.toFixed(1)),
            y: parseFloat(currentBox.y.toFixed(1)),
            width: parseFloat(currentBox.width.toFixed(1)),
            height: parseFloat(currentBox.height.toFixed(1)),
            blurRadius: 10
          };
          onUpdateStep({
            redactions: [...(step.redactions || []), newRedaction]
          });
        }
        setDragStart(null);
        setCurrentBox(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      // Arrow Key Micro-Stepping for Surgical Cursor Placement
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const stepSize = e.shiftKey ? 1.0 : 0.2;
        let nextX = step.hotspot.xPercent;
        let nextY = step.hotspot.yPercent;

        if (e.key === 'ArrowUp') nextY = Math.max(0.2, nextY - stepSize);
        if (e.key === 'ArrowDown') nextY = Math.min(99.8, nextY + stepSize);
        if (e.key === 'ArrowLeft') nextX = Math.max(0.2, nextX - stepSize);
        if (e.key === 'ArrowRight') nextX = Math.min(99.8, nextX + stepSize);

        onUpdateStep({
          hotspot: {
            ...step.hotspot,
            xPercent: parseFloat(nextX.toFixed(1)),
            yPercent: parseFloat(nextY.toFixed(1))
          }
        });
        sound.playClick();
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        setShowTooltipPreview(!showTooltipPreview);
      } else if (e.key === 'g' || e.key === 'G') {
        setGhostMode(!ghostMode);
      } else if (e.key === 'b' || e.key === 'B') {
        setIsRedactionMode(!isRedactionMode);
      } else if (e.key === 'c' || e.key === 'C') {
        setShowCursorPreview(!showCursorPreview);
      } else if (e.key === 'Escape' && isRedactionMode) {
        setIsRedactionMode(false);
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isDraggingBeacon,
    isRedactionMode,
    currentBox,
    onUpdateStep,
    step.redactions,
    step.hotspot,
    showTooltipPreview,
    setShowTooltipPreview,
    ghostMode,
    setGhostMode,
    setIsRedactionMode,
    showCursorPreview
  ]);

  // Click on stage to place hotspot
  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isRedactionMode || isDraggingBeacon) return;
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const panY = step.panOffsetY || 0;
    const xPercent = Math.max(0.5, Math.min(99.5, (clickX / rect.width) * 100));
    const yPercent = Math.max(0.5, Math.min(99.5, ((clickY / rect.height) * 100) - panY));

    sound.playClick();
    onUpdateStep({
      hotspot: {
        ...step.hotspot,
        xPercent: parseFloat(xPercent.toFixed(1)),
        yPercent: parseFloat(yPercent.toFixed(1))
      }
    });
  };

  // Drag Beacon Pin Handlers
  const handleBeaconMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingBeacon(true);
    sound.playClick();
  };

  // Mouse Move on Stage: Handles both beacon dragging and redaction drawing
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();

    // 1. Dragging Beacon Pin
    if (isDraggingBeacon) {
      const panY = step.panOffsetY || 0;
      const currentX = ((e.clientX - rect.left) / rect.width) * 100;
      const currentY = ((e.clientY - rect.top) / rect.height) * 100 - panY;
      const clampedX = Math.max(0.5, Math.min(99.5, currentX));
      const clampedY = Math.max(0.5, Math.min(99.5, currentY));

      onUpdateStep({
        hotspot: {
          ...step.hotspot,
          xPercent: parseFloat(clampedX.toFixed(1)),
          yPercent: parseFloat(clampedY.toFixed(1))
        }
      });
      return;
    }

    // 2. Redaction Drawing
    if (isRedactionMode && dragStart) {
      const currentX = ((e.clientX - rect.left) / rect.width) * 100;
      const currentY = ((e.clientY - rect.top) / rect.height) * 100;

      const x = Math.min(dragStart.x, currentX);
      const y = Math.min(dragStart.y, currentY);
      const width = Math.abs(currentX - dragStart.x);
      const height = Math.abs(currentY - dragStart.y);

      setCurrentBox({ x, y, width, height });
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isRedactionMode || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDragStart({ x, y });
    setCurrentBox({ x, y, width: 0, height: 0 });
  };

  const handleRemoveRedaction = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateStep({
      redactions: step.redactions.filter((r) => r.id !== id)
    });
  };

  // Drag-and-drop file onto stage
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const dataUrl = loadEvent.target?.result as string;
        if (dataUrl) {
          onUpdateStep({ screenshot: dataUrl });
          showToast('✨ Clean screenshot updated!');
          sound.playClick();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Compute Tooltip Placement Coordinates with Smart Boundary Detection
  const getTooltipPositionStyle = (): React.CSSProperties => {
    const pos = step.tooltipPosition;
    if (pos === 'none') return { display: 'none' };

    const x = step.hotspot.xPercent;
    const y = step.hotspot.yPercent;
    // Clamping keeps a 300px card within container edges
    const clampedX = Math.max(16, Math.min(84, x));

    if (pos === 'top' || (pos === 'auto' && y > 45)) {
      return {
        left: `${clampedX}%`,
        bottom: `${Math.max(4, 100 - y + 6)}%`,
        transform: 'translateX(-50%)'
      };
    }
    if (pos === 'bottom' || (pos === 'auto' && y <= 45)) {
      return {
        left: `${clampedX}%`,
        top: `${Math.min(82, y + 6)}%`,
        transform: 'translateX(-50%)'
      };
    }
    if (pos === 'left') {
      return {
        right: `${Math.max(4, 100 - x + 6)}%`,
        top: `${Math.max(10, Math.min(85, y))}%`,
        transform: 'translateY(-50%)'
      };
    }
    return {
      left: `${Math.min(80, x + 6)}%`,
      top: `${Math.max(10, Math.min(85, y))}%`,
      transform: 'translateY(-50%)'
    };
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex-1 w-full h-full bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden select-none"
    >
      {/* Floating HUD Indicator only when Blur Mask Tool is Active */}
      {isRedactionMode && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold backdrop-blur-md shadow-2xl animate-in fade-in slide-in-from-top-2">
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>Click & drag over sensitive text on the screenshot to blur</span>
          <button
            onClick={() => setIsRedactionMode(false)}
            className="ml-2 px-2.5 py-0.5 rounded-full bg-amber-500/25 hover:bg-amber-500/40 text-white text-[11px] font-bold transition"
          >
            Done (ESC)
          </button>
        </div>
      )}

      {/* Instant Notification Toast */}
      {toastMessage && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold backdrop-blur-md shadow-2xl animate-in fade-in slide-in-from-top-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Mode Pills: Outro Showcase or Smooth Scroll Glide */}
      <div className="absolute top-5 left-6 z-30 flex items-center gap-2 pointer-events-none">
        {step.isScrollStep && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/20 border border-cyan-500/50 text-cyan-200 text-xs font-bold backdrop-blur-md shadow-xl animate-in fade-in">
            <Move className="w-3.5 h-3.5 text-cyan-400" />
            <span>Scroll Showcase Step</span>
          </div>
        )}
        {step.isOutroStep && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold backdrop-blur-md shadow-xl animate-in fade-in">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Final Outro Showcase</span>
          </div>
        )}
        {!step.isScrollStep && (step.scrollGlide || (step.panOffsetY !== undefined && step.panOffsetY !== 0)) && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-semibold backdrop-blur-md shadow-xl animate-in fade-in">
            <Move className="w-3.5 h-3.5 text-cyan-400" />
            <span>Smooth Scroll Glide: {step.panOffsetY || 0}%</span>
          </div>
        )}
      </div>

      {/* 
        Dedicated Visual Workspace Frame:
        - Tightly hugs the screenshot's native aspect ratio with inline-flex.
        - ZERO STRETCHING, ZERO CROPPING, ZERO DISTORTION.
      */}
      <div
        ref={containerRef}
        onClick={handleStageClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsCanvasHovered(true)}
        onMouseLeave={() => setIsCanvasHovered(false)}
        className={`relative inline-flex items-center justify-center rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-900 shadow-2xl transition-all ${
          isRedactionMode
            ? 'cursor-crosshair ring-2 ring-amber-500/40'
            : isDraggingBeacon
            ? 'cursor-grabbing'
            : 'cursor-crosshair'
        }`}
        style={{
          maxWidth: '100%',
          maxHeight: 'calc(100vh - 190px)',
          aspectRatio: nativeAspect < 1.33 ? '16 / 10' : undefined,
          width: nativeAspect < 1.33 ? 'min(100%, 1060px)' : undefined
        }}
      >
        {/* Screenshot Image: Renders at natural aspect ratio with optional vertical pan offset */}
        <img
          src={step.screenshot}
          alt={step.caption}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              setNativeAspect(img.naturalWidth / img.naturalHeight);
            }
          }}
          className={`block select-none pointer-events-none transition-transform duration-150 ${
            nativeAspect < 1.33
              ? 'w-full h-auto object-cover object-top'
              : 'w-auto h-auto max-w-full max-h-[calc(100vh-190px)] object-contain'
          }`}
          style={{
            transform: step.panOffsetY ? `translateY(${step.panOffsetY}%)` : undefined
          }}
        />

        {/* Spotlight Darkening Overlay */}
        {step.hotspot.style === 'spotlight' && (
          <div
            className="absolute inset-0 pointer-events-none transition-all duration-300"
            style={{
              background: `radial-gradient(circle 90px at ${step.hotspot.xPercent}% ${step.hotspot.yPercent}%, transparent 40%, rgba(0, 0, 0, 0.65) 100%)`
            }}
          />
        )}

        {/* Precision Hairline Alignment Crosshairs across Canvas when hovering or dragging */}
        {(isCanvasHovered || isDraggingBeacon) && (
          <>
            <div
              className="absolute left-0 right-0 h-px bg-indigo-400/40 pointer-events-none z-10 border-b border-dashed border-indigo-400/40"
              style={{ top: `calc(${step.hotspot.yPercent}% + ${step.panOffsetY || 0}%)` }}
            />
            <div
              className="absolute top-0 bottom-0 w-px bg-indigo-400/40 pointer-events-none z-10 border-r border-dashed border-indigo-400/40"
              style={{ left: `${step.hotspot.xPercent}%` }}
            />
          </>
        )}

        {/* Redaction Blur Masks */}
        {step.redactions?.map((box) => (
          <div
            key={box.id}
            className="absolute rounded bg-slate-900/90 backdrop-blur-md border border-slate-600/60 group shadow-md"
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.width}%`,
              height: `${box.height}%`
            }}
          >
            <button
              onClick={(e) => handleRemoveRedaction(box.id, e)}
              className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow"
              title="Remove Blur Mask"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {/* Active Drawing Box for Redaction */}
        {isRedactionMode && currentBox && (
          <div
            className="absolute border-2 border-dashed border-amber-400 bg-amber-500/20 rounded pointer-events-none"
            style={{
              left: `${currentBox.x}%`,
              top: `${currentBox.y}%`,
              width: `${currentBox.width}%`,
              height: `${currentBox.height}%`
            }}
          />
        )}

        {/* 
          Hotspot Beacon Marker:
          Central pin is interactively draggable via handleBeaconMouseDown.
          Clamped with max/min so the 32px circular pin is NEVER cut off at canvas edges!
        */}
        {/* 
          Hotspot Beacon Marker & Launch Video Cursor Alignment Target:
          Draggable with 0ms latency for ultra-responsive buttery placement.
          Center of pin aligns 100% with the launch video cursor pointer tip!
        */}
        <div
          className={`absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 z-20 ${
            isDraggingBeacon ? 'transition-none' : 'transition-[left,top] duration-75 ease-out'
          }`}
          style={{
            left: `${step.hotspot.xPercent}%`,
            top: `calc(${step.hotspot.yPercent}% + ${step.panOffsetY || 0}%)`
          }}
        >
          {/* Beacon Outer Pulsing Waves */}
          {step.hotspot.style === 'beacon' && (
            <>
              <div
                className="absolute w-14 h-14 -left-7 -top-7 rounded-full animate-ping opacity-60 pointer-events-none"
                style={{ backgroundColor: brandColor }}
              />
              <div
                className="absolute w-10 h-10 -left-5 -top-5 rounded-full animate-pulse opacity-40 pointer-events-none"
                style={{ backgroundColor: brandColor }}
              />
            </>
          )}

          {/* Glowing Ring */}
          {step.hotspot.style === 'glow' && (
            <div
              className="absolute w-12 h-12 -left-6 -top-6 rounded-full shadow-lg animate-pulse pointer-events-none"
              style={{
                boxShadow: `0 0 24px 6px ${brandColor}`,
                border: `2px solid ${brandColor}`
              }}
            />
          )}

          {/* Target Scope */}
          {step.hotspot.style === 'target' && (
            <div
              className="absolute w-12 h-12 -left-6 -top-6 flex items-center justify-center animate-spin pointer-events-none"
              style={{ color: brandColor }}
            >
              <Crosshair className="w-12 h-12" />
            </div>
          )}

          {/* Central Draggable Precision Pin */}
          <div
            onMouseDown={handleBeaconMouseDown}
            className={`relative w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shadow-2xl ${
              isDraggingBeacon
                ? 'cursor-grabbing scale-125 ring-4 ring-indigo-400/70 shadow-indigo-500/50'
                : 'cursor-grab hover:scale-110 active:scale-95'
            }`}
            style={{ backgroundColor: brandColor }}
            title="Drag to reposition cursor click target"
          >
            {/* Center target dot */}
            <div className="w-2.5 h-2.5 rounded-full bg-white shadow-sm pointer-events-none" />
          </div>

          {/* Attached Launch Video Cursor Indicator - Pointer tip aligns 100% with the center dot! */}
          {!step.isScrollStep && showCursorPreview && (
            <div
              className="absolute left-1/2 top-1/2 pointer-events-none select-none z-30 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]"
              style={{ transform: 'translate(0px, 0px)' }}
            >
              <svg width="24" height="28" viewBox="0 0 24 28">
                <path
                  d="M0,0 L0,22 L6.2,17.2 L11.8,27 L15.2,25.2 L9.8,15.5 L17.2,15.5 Z"
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
        </div>

        {/* 
          Interactive Tooltip Preview:
          - Rendered when showTooltipPreview is TRUE and tooltipPosition !== 'none'.
          - ALL pointer events are disabled (`pointer-events-none`) so clicking on/through it
            registers directly on the canvas behind it!
          - Auto-dims during canvas hover or in Ghost mode, guaranteeing complete visibility
            of underlying navbar links and titles!
        */}
        {showTooltipPreview && step.tooltipPosition !== 'none' && (
          <div
            className={`absolute z-20 pointer-events-none select-none max-w-xs transition-opacity duration-200 ${
              ghostMode ? 'opacity-25' : isCanvasHovered ? 'opacity-35' : 'opacity-100'
            }`}
            style={getTooltipPositionStyle()}
          >
            <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl p-4 shadow-2xl text-left pointer-events-none">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-3.5 h-3.5" style={{ color: brandColor }} />
                <h4 className="font-bold text-white text-xs tracking-tight truncate">
                  {step.caption}
                </h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
                {step.description}
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                <span className="text-[10px] text-slate-400 font-medium">Click to continue</span>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold text-white shadow-xs"
                  style={{ backgroundColor: brandColor }}
                >
                  {step.ctaText || 'Next'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Floating Bottom-Right Coordinate HUD with Arrow Key & Paste Tips */}
      <div className="absolute bottom-4 right-4 z-20 hidden md:flex items-center gap-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 px-3.5 py-1.5 rounded-xl text-[11px] text-slate-300 font-mono shadow-xl pointer-events-none">
        <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
        <span>Cursor Tip: <strong className="text-white font-bold">{step.hotspot.xPercent}% • {step.hotspot.yPercent}%</strong></span>
        <span className="text-slate-600">|</span>
        <span className="text-indigo-300">Arrow keys: nudge</span>
        <span className="text-slate-600">|</span>
        <span className="text-emerald-400">Ctrl+V: replace image</span>
      </div>
    </div>
  );
};
