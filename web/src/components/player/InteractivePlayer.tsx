'use client';

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Play,
  Pause,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  List,
  ChevronRight,
  ChevronLeft,
  Star,
  Crosshair
} from 'lucide-react';
import { DemoProject } from '@/types/demo';
import { sound } from '@/lib/sound';

interface InteractivePlayerProps {
  project: DemoProject;
  isEmbedded?: boolean;
}

export const InteractivePlayer: React.FC<InteractivePlayerProps> = ({
  project,
  isEmbedded = false
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [leadEmail, setLeadEmail] = useState('');
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [nudgeEffect, setNudgeEffect] = useState(false);
  const [playerAspect, setPlayerAspect] = useState<number>(1.6);

  const containerRef = useRef<HTMLDivElement>(null);
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const steps = project.steps;
  const currentStep = steps[currentStepIndex];

  // Dynamic aspect ratio calculation to guarantee 100% full view without cropping
  useEffect(() => {
    if (!currentStep?.screenshot) return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setPlayerAspect(img.naturalWidth / img.naturalHeight);
      }
    };
    img.src = currentStep.screenshot;
    if (img.complete && img.naturalWidth > 0) {
      setPlayerAspect(img.naturalWidth / img.naturalHeight);
    }
  }, [currentStep?.screenshot]);

  // Sound sync
  useEffect(() => {
    sound.setMuted(isMuted);
    sound.setSoundProfile(project.videoSettings.soundProfile || 'apple');
  }, [isMuted, project.videoSettings.soundProfile]);

  // Autoplay handler
  useEffect(() => {
    if (!isAutoplay || isCompleted) {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
      return;
    }

    autoplayTimerRef.current = setInterval(() => {
      advanceStep();
    }, 4000);

    return () => {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    };
  }, [isAutoplay, currentStepIndex, isCompleted]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        advanceStep();
      } else if (e.key === 'ArrowLeft') {
        prevStep();
      } else if (e.key === 'r' || e.key === 'R') {
        restart();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStepIndex, isCompleted]);

  const advanceStep = () => {
    if (currentStepIndex < steps.length - 1) {
      sound.playClick();
      sound.playWhoosh();
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      sound.playSuccessFanfare();
      setIsCompleted(true);
      triggerConfetti();
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      sound.playWhoosh();
      setCurrentStepIndex((prev) => prev - 1);
      setIsCompleted(false);
    }
  };

  const restart = () => {
    setCurrentStepIndex(0);
    setIsCompleted(false);
    setEmailSubmitted(false);
    setRating(0);
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 }
      });
    } catch {}
  };

  const handleStageMissClick = () => {
    if (isCompleted) return;
    setNudgeEffect(true);
    setTimeout(() => setNudgeEffect(false), 500);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const getTooltipPositionStyle = () => {
    if (!currentStep) return {};
    const pos = currentStep.tooltipPosition;
    if (pos === 'none') return { display: 'none' };
    const x = currentStep.hotspot.xPercent;
    const y = currentStep.hotspot.yPercent;
    const clampedX = Math.max(16, Math.min(84, x));

    if (pos === 'top' || (pos === 'auto' && y > 45)) {
      return {
        left: `${clampedX}%`,
        bottom: `${Math.max(4, 100 - y + 5)}%`,
        transform: 'translateX(-50%)'
      };
    }
    if (pos === 'bottom' || (pos === 'auto' && y <= 45)) {
      return {
        left: `${clampedX}%`,
        top: `${Math.min(82, y + 5)}%`,
        transform: 'translateX(-50%)'
      };
    }
    if (pos === 'left') {
      return {
        right: `${Math.max(4, 100 - x + 5)}%`,
        top: `${Math.max(10, Math.min(85, y))}%`,
        transform: 'translateY(-50%)'
      };
    }
    return {
      left: `${Math.min(80, x + 5)}%`,
      top: `${Math.max(10, Math.min(85, y))}%`,
      transform: 'translateY(-50%)'
    };
  };

  const progressPercent = ((currentStepIndex + 1) / steps.length) * 100;
  const showMacHeader = (project.videoSettings.windowFrame || 'macos') === 'macos';

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden ${
        project.theme === 'midnight'
          ? 'bg-black text-slate-100'
          : project.theme === 'light'
          ? 'bg-slate-100 text-slate-900'
          : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Top Progress Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800 z-30">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: isCompleted ? '100%' : `${progressPercent}%`,
            backgroundColor: project.brandColor
          }}
        />
      </div>

      {/* Main Interactive Stage Container with macOS Window Frame */}
      <div className="w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl border border-slate-800/90 bg-slate-900 flex flex-col">
        {/* Mac Window Header Bar */}
        {showMacHeader && (
          <div className="h-9 bg-slate-900/95 border-b border-slate-800/80 px-4 flex items-center justify-between z-10 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
            </div>
            <span className="text-xs font-semibold text-slate-400 truncate max-w-md">
              {project.title}
            </span>
            <div className="w-12 text-right text-[10px] text-slate-500 font-mono">
              {currentStepIndex + 1}/{steps.length}
            </div>
          </div>
        )}

        {/* Stage Viewport: Tightly wraps screenshot with zero stretching */}
        <div
          onClick={handleStageMissClick}
          style={{
            maxWidth: '100%',
            maxHeight: '82vh'
          }}
          className="relative inline-flex items-center justify-center bg-slate-950 overflow-hidden cursor-default transition-all duration-150 mx-auto"
        >
          {!isCompleted && currentStep && (
            <>
              {/* Screenshot: 100% full view, never cropped, never stretched */}
              <img
                src={currentStep.screenshot}
                alt={currentStep.caption}
                className="block w-auto h-auto max-w-full max-h-[82vh] object-contain pointer-events-none transition-all duration-300 select-none"
                style={{
                  transform: currentStep.panOffsetY ? `translateY(${currentStep.panOffsetY}%)` : undefined
                }}
              />

              {/* Spotlight Dimmer */}
              {currentStep.hotspot.style === 'spotlight' && (
                <div
                  className="absolute inset-0 pointer-events-none transition-all duration-300"
                  style={{
                    background: `radial-gradient(circle 95px at ${currentStep.hotspot.xPercent}% ${currentStep.hotspot.yPercent}%, transparent 40%, rgba(0, 0, 0, 0.72) 100%)`
                  }}
                />
              )}

              {/* Redaction Blur Masks */}
              {currentStep.redactions?.map((box) => (
                <div
                  key={box.id}
                  className="absolute rounded bg-slate-900/95 backdrop-blur-md border border-slate-700/60 pointer-events-none"
                  style={{
                    left: `${box.x}%`,
                    top: `${box.y}%`,
                    width: `${box.width}%`,
                    height: `${box.height}%`
                  }}
                />
              ))}

              {/* Hotspot Target Button: Clamped so the circular button is never clipped at borders */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  advanceStep();
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group outline-none transition-transform duration-200 ${
                  nudgeEffect ? 'scale-125' : 'hover:scale-110'
                }`}
                style={{
                  left: `max(18px, min(calc(100% - 18px), ${currentStep.hotspot.xPercent}%))`,
                  top: `calc(max(18px, min(calc(100% - 18px), ${currentStep.hotspot.yPercent}%)) + ${currentStep.panOffsetY || 0}%)`
                }}
                title="Click here to advance"
              >
                {/* Style: Radar Beacon */}
                {currentStep.hotspot.style === 'beacon' && (
                  <>
                    <div
                      className="absolute w-16 h-16 -left-8 -top-8 rounded-full animate-ping opacity-60 pointer-events-none"
                      style={{ backgroundColor: project.brandColor }}
                    />
                    <div
                      className="absolute w-12 h-12 -left-6 -top-6 rounded-full animate-pulse opacity-40 pointer-events-none"
                      style={{ backgroundColor: project.brandColor }}
                    />
                  </>
                )}

                {/* Style: Glow Ring */}
                {currentStep.hotspot.style === 'glow' && (
                  <div
                    className="absolute w-14 h-14 -left-7 -top-7 rounded-full animate-pulse pointer-events-none"
                    style={{
                      boxShadow: `0 0 28px 8px ${project.brandColor}`,
                      border: `2px solid ${project.brandColor}`
                    }}
                  />
                )}

                {/* Style: Target Scope */}
                {currentStep.hotspot.style === 'target' && (
                  <div className="absolute w-12 h-12 -left-6 -top-6 flex items-center justify-center animate-spin pointer-events-none text-indigo-400">
                    <Crosshair className="w-12 h-12" />
                  </div>
                )}

                {/* Center Pin */}
                <div
                  className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shadow-2xl transition group-hover:scale-105"
                  style={{ backgroundColor: project.brandColor }}
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-white shadow-sm" />
                </div>
              </button>

              {/* Callout Tooltip Card */}
              {currentStep.tooltipPosition !== 'none' && (
                <div
                  className={`absolute z-30 max-w-xs transition-all duration-300 ${
                    nudgeEffect ? 'translate-y-[-4px]' : ''
                  }`}
                  style={getTooltipPositionStyle()}
                >
                  <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-xl p-3.5 shadow-2xl text-left animate-in fade-in duration-200">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full animate-ping"
                        style={{ backgroundColor: project.brandColor }}
                      />
                      <h4 className="font-bold text-white text-xs tracking-tight">
                        {currentStep.caption}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
                      {currentStep.description}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                      <span className="text-[10px] text-slate-400 font-medium">
                        Step {currentStepIndex + 1} of {steps.length}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          advanceStep();
                        }}
                        className="px-2.5 py-1 rounded text-[11px] font-bold text-white shadow-sm transition hover:opacity-90 flex items-center gap-1"
                        style={{ backgroundColor: project.brandColor }}
                      >
                        <span>{currentStep.ctaText || 'Next'}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* End Screen / Conversion Card */}
          {isCompleted && (
            <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-300">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mb-3 shadow-xl">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <h2 className="text-xl font-black text-white tracking-tight mb-1.5">
                {project.cta.title || 'You have completed the walkthrough!'}
              </h2>

              <p className="text-xs text-slate-300 max-w-md mb-4 leading-relaxed">
                {project.cta.description || 'Take the next step and experience how simple it is in practice.'}
              </p>

              {/* 5-Star Interactive Rating */}
              <div className="flex items-center gap-1.5 mb-4 p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[11px] text-slate-400 mr-1.5 font-medium">Rate this demo:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => {
                      setRating(star);
                      sound.playBubblePop();
                    }}
                    className="p-1 text-slate-600 hover:text-amber-400 transition transform hover:scale-110"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        rating >= star ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="text-[11px] font-bold text-amber-400 ml-1">
                    {rating}.0 / 5.0
                  </span>
                )}
              </div>

              {/* Email Lead Capture */}
              {project.cta.collectEmail && !emailSubmitted && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (leadEmail.trim()) {
                      setEmailSubmitted(true);
                      sound.playClick();
                    }
                  }}
                  className="w-full max-w-sm flex items-center gap-2 mb-4"
                >
                  <input
                    type="email"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="Enter your work email..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition hover:opacity-90 flex-shrink-0"
                    style={{ backgroundColor: project.brandColor }}
                  >
                    Submit
                  </button>
                </form>
              )}

              {emailSubmitted && (
                <div className="mb-4 px-3.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Thank you! Your access details have been sent.</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (project.cta.buttonUrl) {
                      window.open(project.cta.buttonUrl, '_blank');
                    }
                  }}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-xl transition transform hover:scale-105 flex items-center gap-2"
                  style={{ backgroundColor: project.brandColor }}
                >
                  <span>{project.cta.buttonText || 'Get Started Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={restart}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay Demo</span>
                </button>
              </div>
            </div>
          )}

          {/* Watermark */}
          {project.showWatermark && (
            <div className="absolute bottom-3 right-3 text-[11px] text-slate-400/80 font-medium pointer-events-none select-none bg-slate-950/60 backdrop-blur-xs px-2 py-0.5 rounded">
              ⚡ Made with ClickFlow
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Navigation HUD */}
      <div className="mt-4 flex items-center gap-3 bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full border border-slate-800 shadow-xl select-none">
        <button
          onClick={prevStep}
          disabled={currentStepIndex === 0 || isCompleted}
          className="p-1.5 rounded-full text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
          title="Previous Step"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Step dots */}
        <div className="flex items-center gap-1.5 px-2">
          {steps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentStepIndex(idx);
                setIsCompleted(false);
              }}
              className={`h-2 rounded-full transition-all ${
                idx === currentStepIndex && !isCompleted
                  ? 'w-6 shadow-sm'
                  : 'w-2 bg-slate-700 hover:bg-slate-600'
              }`}
              style={{
                backgroundColor:
                  idx === currentStepIndex && !isCompleted
                    ? project.brandColor
                    : idx < currentStepIndex || isCompleted
                    ? 'rgba(255,255,255,0.4)'
                    : undefined
              }}
              title={`Step ${idx + 1}`}
            />
          ))}
        </div>

        <button
          onClick={advanceStep}
          disabled={isCompleted}
          className="p-1.5 rounded-full text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
          title="Next Step"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-slate-800" />

        {/* Autoplay */}
        <button
          onClick={() => setIsAutoplay(!isAutoplay)}
          className={`p-1.5 rounded-full transition ${
            isAutoplay ? 'text-indigo-400 bg-indigo-500/20' : 'text-slate-400 hover:text-white'
          }`}
          title={isAutoplay ? 'Pause Autoplay' : 'Start Autoplay'}
        >
          {isAutoplay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>

        {/* Sound toggle */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-1.5 rounded-full text-slate-400 hover:text-white transition"
          title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        {/* Restart */}
        <button
          onClick={restart}
          className="p-1.5 rounded-full text-slate-400 hover:text-white transition"
          title="Restart Walkthrough"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* Fullscreen */}
        <button
          onClick={toggleFullscreen}
          className="p-1.5 rounded-full text-slate-400 hover:text-white transition"
          title="Toggle Fullscreen"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
