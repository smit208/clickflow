'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Sparkles,
  CheckCircle,
  X,
  Volume2,
  Music,
  Laptop,
  Image as ImageIcon,
  Monitor,
  Zap,
  Mic,
  MicOff
} from 'lucide-react';
import { DemoProject, SoundProfile, WallpaperPreset, WindowFrameStyle } from '@/types/demo';
import { VideoRenderer, ExportResult } from '@/lib/videoEngine';
import { sound, naturalizeNarrationScript } from '@/lib/sound';

interface VideoPreviewModalProps {
  project: DemoProject;
  isOpen?: boolean;
  onClose?: () => void;
  onUpdateProject?: (updated: Partial<DemoProject>) => void;
  isStandaloneTab?: boolean;
}

export const VideoPreviewModal: React.FC<VideoPreviewModalProps> = ({
  project,
  isOpen = true,
  onClose,
  onUpdateProject,
  isStandaloneTab = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<VideoRenderer | null>(null);

  // Autonomous playback clock refs (Decoupled from React render cycle for rock-solid 60 FPS)
  const currentTimeRef = useRef<number>(0);
  const isPlayingRef = useRef<boolean>(true);
  const playbackSpeedRef = useRef<number>(1);
  const lastTimestampRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const lastUiUpdateRef = useRef<number>(0);
  const lastClickedStepRef = useRef<number>(-1);
  const lastStepIndexRef = useRef<number>(-1);
  const hasPlayedFanfareRef = useRef<boolean>(false);
  const timeDisplayRef = useRef<HTMLSpanElement>(null);
  const timelineSliderRef = useRef<HTMLInputElement>(null);
  const isDraggingSliderRef = useRef<boolean>(false);

  // React UI States
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(() => {
    return project.steps?.reduce((sum, s) => sum + (s.durationSec || 3.5), 0) || 10;
  });
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatusText, setExportStatusText] = useState('Encoding 4K video with audio...');
  const [exportSuccess, setExportSuccess] = useState(false);
  const [downloadedFilename, setDownloadedFilename] = useState('');
  const [downloadedFormat, setDownloadedFormat] = useState<'mp4' | 'webm'>('mp4');

  // Export Quality Settings (4K Ultra-HD by default for pristine Screen Studio master quality)
  const [exportResolution, setExportResolution] = useState<'1080p' | '2k' | '4k'>('4k');
  const [exportFps, setExportFps] = useState<30 | 60 | 120>(60);
  const [exportFormat, setExportFormat] = useState<'auto' | 'mp4' | 'webm'>('auto');

  // Local Video Customization Settings
  const [zoomIntensity, setZoomIntensity] = useState(project.videoSettings?.zoomIntensity || 2.1);
  const [showRipples, setShowRipples] = useState(project.videoSettings?.showClickRipples ?? true);
  const [showSubtitles, setShowSubtitles] = useState(project.videoSettings?.showSubtitles ?? true);
  const [wallpaper, setWallpaper] = useState<WallpaperPreset>(
    project.videoSettings?.wallpaper || 'sequoia'
  );
  const [windowFrame, setWindowFrame] = useState<WindowFrameStyle>(
    project.videoSettings?.windowFrame || 'macos'
  );
  const [soundProfile, setSoundProfile] = useState<SoundProfile>(
    project.videoSettings?.soundProfile || 'apple'
  );
  const [ambientMusic, setAmbientMusic] = useState(project.videoSettings?.ambientMusic ?? false);
  const [enableVoiceNarration, setEnableVoiceNarration] = useState(true);
  const [selectedVoice, setSelectedVoice] = useState(
    project.videoSettings?.voiceName || 'en-US-JennyNeural'
  );

  // Sync sound profile
  useEffect(() => {
    sound.setSoundProfile(soundProfile);
  }, [soundProfile]);

  // Ambient music controller in live preview
  useEffect(() => {
    if (ambientMusic && isPlaying) {
      sound.startAmbientMusic();
    } else {
      sound.stopAmbientMusic();
    }
    return () => {
      sound.stopAmbientMusic();
    };
  }, [ambientMusic, isPlaying]);

  // Stop narration on pause or unmount
  useEffect(() => {
    if (!isPlaying) {
      sound.stopSpeaking();
    }
    return () => {
      sound.stopSpeaking();
    };
  }, [isPlaying]);

  // Build / update renderer instance
  const getActiveProject = useCallback((): DemoProject => {
    return {
      ...project,
      videoSettings: {
        ...project.videoSettings,
        zoomIntensity,
        showClickRipples: showRipples,
        showSubtitles,
        fps: exportFps,
        resolution: exportResolution,
        wallpaper,
        windowFrame,
        soundProfile,
        ambientMusic,
        voiceName: selectedVoice
      }
    };
  }, [
    project,
    zoomIntensity,
    showRipples,
    showSubtitles,
    exportFps,
    exportResolution,
    wallpaper,
    windowFrame,
    soundProfile,
    ambientMusic,
    selectedVoice
  ]);

  // Initialize Renderer & Duration
  useEffect(() => {
    const activeProject = getActiveProject();
    const renderer = new VideoRenderer(activeProject);
    rendererRef.current = renderer;

    const dur = renderer.getTotalDuration();
    setTotalDuration(dur);

    renderer.preloadImages().then(() => {
      if (canvasRef.current) {
        try {
          renderer.renderFrame(canvasRef.current, currentTimeRef.current);
        } catch (e) {}
      }
    });
  }, [getActiveProject]);

  // Autonomous 60 FPS Canvas Animation Loop for Live Preview
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    playbackSpeedRef.current = playbackSpeed;

    if (!isPlaying) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      return;
    }

    lastTimestampRef.current = performance.now();

    const loop = (now: number) => {
      if (!isPlayingRef.current) return;

      const delta = Math.min((now - lastTimestampRef.current) / 1000, 0.1);
      lastTimestampRef.current = now;

      const renderer = rendererRef.current;
      const dur = renderer ? renderer.getTotalDuration() : 10;

      let nextTime = currentTimeRef.current + delta * playbackSpeedRef.current;
      if (nextTime >= dur) {
        nextTime = 0;
        lastClickedStepRef.current = -1;
        lastStepIndexRef.current = -1;
        hasPlayedFanfareRef.current = false;
      }
      currentTimeRef.current = nextTime;

      // Direct Canvas Draw
      if (canvasRef.current && renderer) {
        try {
          renderer.renderFrame(canvasRef.current, nextTime);

          // Audio triggers
          const stepInfo = renderer.getStepAtTime(nextTime);
          const localProgress = stepInfo.stepLocalTime / stepInfo.stepDuration;

          // Whoosh and AI Voice narration on step boundary
          if (stepInfo.stepIndex !== lastStepIndexRef.current) {
            lastStepIndexRef.current = stepInfo.stepIndex;
            if (nextTime > 0.15) {
              sound.playWhoosh();
            }
            if (enableVoiceNarration) {
              const rawCap = (stepInfo.step.caption || '').trim();
              const rawDesc = (stepInfo.step.description || '').trim();
              let narrationText = (stepInfo.step.voiceoverText || '').trim();
              if (!narrationText) {
                let stepText = '';
                if (rawCap && rawDesc) {
                  if (rawCap.toLowerCase() === rawDesc.toLowerCase()) {
                    stepText = rawCap;
                  } else if (rawDesc.toLowerCase().startsWith(rawCap.toLowerCase())) {
                    stepText = rawDesc;
                  } else {
                    stepText = `${rawCap}. ${rawDesc}`;
                  }
                } else {
                  stepText = rawCap || rawDesc;
                }
                narrationText = naturalizeNarrationScript(
                  stepText,
                  stepInfo.stepIndex,
                  project.steps?.length || 1
                );
              }
              if (narrationText) {
                sound.speakNarration(narrationText, selectedVoice);
              }
            }
          }

          // Tactile Click Snap at localProgress = 0.48 (matches visual cursor & ripple)
          if (localProgress >= 0.48 && lastClickedStepRef.current !== stepInfo.stepIndex) {
            lastClickedStepRef.current = stepInfo.stepIndex;
            sound.playClick();
          }

          // Celebratory Triumph Fanfare on Final Tour Outro Reveal
          const totalStepsCount = project.steps?.length || 1;
          if (
            stepInfo.stepIndex === totalStepsCount - 1 &&
            localProgress >= 0.60 &&
            !hasPlayedFanfareRef.current
          ) {
            hasPlayedFanfareRef.current = true;
            sound.playSuccessFanfare();
          }
        } catch (err) {
          console.error('Frame render error:', err);
        }
      }

      // Direct DOM updates for 60 FPS buttery smooth scrubbing without React re-render lag
      if (timelineSliderRef.current && !isDraggingSliderRef.current) {
        timelineSliderRef.current.value = String(nextTime);
      }
      if (timeDisplayRef.current) {
        timeDisplayRef.current.textContent = formatTime(nextTime);
      }

      // Smooth Scrubber Throttle: update React state at ~2 FPS for background sync without GC frame drops
      if (now - lastUiUpdateRef.current > 500) {
        lastUiUpdateRef.current = now;
        setCurrentTime(nextTime);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [isPlaying, playbackSpeed]);

  // Seek handler
  const handleSeek = (newTime: number) => {
    sound.stopSpeaking();
    currentTimeRef.current = newTime;
    setCurrentTime(newTime);
    if (timelineSliderRef.current) {
      timelineSliderRef.current.value = String(newTime);
    }
    if (timeDisplayRef.current) {
      timeDisplayRef.current.textContent = formatTime(newTime);
    }
    lastClickedStepRef.current = -1;
    lastStepIndexRef.current = -1;

    if (canvasRef.current && rendererRef.current) {
      try {
        rendererRef.current.renderFrame(canvasRef.current, newTime);
      } catch (e) {}
    }
  };

  // Play / Pause Toggle
  const togglePlayPause = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    isPlayingRef.current = nextState;
    if (!nextState) {
      sound.stopSpeaking();
    } else {
      lastTimestampRef.current = performance.now();
    }
  };

  // Video Export with Deterministic 4K/2K/1080p Engine & Synchronized Stereo Audio
  const handleExport = async () => {
    if (!rendererRef.current || isExporting) return;
    setIsPlaying(false);
    isPlayingRef.current = false;
    setIsExporting(true);
    setExportProgress(0);
    setExportStatusText(`Preparing ${exportResolution.toUpperCase()} master export...`);
    setExportSuccess(false);

    try {
      const activeProject = getActiveProject();
      const exportRenderer = new VideoRenderer(activeProject);
      const result: ExportResult = await exportRenderer.exportVideo(
        (percent, statusText) => {
          setExportProgress(percent);
          setExportStatusText(statusText);
        },
        {
          resolution: exportResolution,
          fps: exportFps,
          format: exportFormat,
          enableVoiceNarration: enableVoiceNarration
        }
      );

      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setDownloadedFilename(result.filename);
      setDownloadedFormat(result.format);
      setExportSuccess(true);
      sound.playSuccessFanfare();
    } catch (err) {
      console.error('Export failed', err);
      alert('Video export encountered an error. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const WALLPAPERS: { id: WallpaperPreset; label: string }[] = [
    { id: 'sequoia', label: 'Sequoia Glow' },
    { id: 'aurora', label: 'Emerald Aurora' },
    { id: 'sunset', label: 'Launch Sunset' },
    { id: 'midnight', label: 'Pure Midnight' },
    { id: 'cyber', label: 'Cyber Grid' },
    { id: 'studio', label: 'Clean Studio' }
  ];

  const SOUND_PROFILES: { id: SoundProfile; label: string }[] = [
    { id: 'apple', label: 'Apple Snap' },
    { id: 'mechanical', label: 'Mechanical' },
    { id: 'pop', label: 'Modern Pop' },
    { id: 'futuristic', label: 'Sci-Fi Ping' }
  ];

  if (!isOpen && !isStandaloneTab) return null;

  const content = (
    <div className="flex-1 w-full h-full flex flex-col items-center justify-between p-5 select-none bg-slate-950 overflow-y-auto">
      {/* Top Header */}
      <div className="w-full max-w-5xl flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Cinematic Launch Video Studio</h2>
            <p className="text-[11px] text-slate-400">
              4K Ultra-HD broadcast export, Screen Studio motion curves, 50 Mbps MP4 with stereo audio
            </p>
          </div>
        </div>

        {/* Actions & Export Button */}
        <div className="flex items-center gap-3">
          {/* Quick Resolution Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-[11px]">
            {(['4k', '2k', '1080p'] as const).map((res) => (
              <button
                key={res}
                onClick={() => setExportResolution(res)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  exportResolution === res
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={res === '4k' ? '3840x2160 (50 Mbps Master)' : res === '2k' ? '2560x1440 (36 Mbps)' : '1920x1080 (26 Mbps)'}
              >
                {res.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Quick FPS Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-[11px]">
            {([60, 120, 30] as const).map((rate) => (
              <button
                key={rate}
                onClick={() => setExportFps(rate)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  exportFps === rate
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {rate} FPS
              </button>
            ))}
          </div>

          {/* Video Format Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-[11px]">
            {(['auto', 'mp4', 'webm'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setExportFormat(fmt)}
                className={`px-2.5 py-1 rounded-lg font-bold uppercase transition ${
                  exportFormat === fmt
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={
                  fmt === 'auto'
                    ? 'Auto-detect: chooses highest fidelity container with full synchronized audio'
                    : fmt === 'mp4'
                    ? 'MP4 (H.264 Video + AAC Stereo Audio)'
                    : 'WebM (VP9 Video + Opus Stereo Audio)'
                }
              >
                {fmt}
              </button>
            ))}
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:opacity-95 text-white shadow-xl shadow-indigo-600/30 transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>
              {isExporting
                ? `Exporting (${exportProgress}%)...`
                : `Export ${exportResolution.toUpperCase()} (${exportFormat === 'webm' ? 'WebM' : 'MP4'} + Audio)`}
            </span>
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative w-full max-w-5xl aspect-video rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={1920}
          height={1080}
          className="w-full h-full object-contain"
        />

        {/* Deterministic Export Progress Overlay */}
        {isExporting && (
          <div className="absolute inset-0 bg-slate-950/94 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">
              Rendering {exportResolution.toUpperCase()} Master Video with Studio Audio
            </h3>
            <p className="text-xs text-slate-400 mb-4 max-w-md font-mono">
              {exportStatusText}
            </p>
            <div className="w-80 h-3 rounded-full bg-slate-800 overflow-hidden mb-2 p-0.5 border border-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-indigo-400">
                {exportProgress}% Complete
              </span>
              <span className="text-[11px] text-slate-500">•</span>
              <span className="text-[11px] text-emerald-400 font-mono font-semibold">
                Natural AI Voiceover & Stereo AAC Audio Included
              </span>
            </div>
          </div>
        )}

        {/* Export Success Banner */}
        {exportSuccess && !isExporting && (
          <div className="absolute top-4 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-5 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-2.5 backdrop-blur-md shadow-2xl animate-in fade-in duration-200">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="font-bold text-white">{downloadedFilename}</span>
              <span className="ml-1 text-emerald-300">
                downloaded! High-bitrate video + Natural AI Speech Voiceover & Stereo AAC Audio. Ready for X, LinkedIn & YouTube.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Studio Control Deck */}
      <div className="w-full max-w-5xl mt-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3">
        {/* Scrubber Timeline */}
        <div className="flex items-center gap-3">
          <span ref={timeDisplayRef} className="text-xs font-mono text-slate-400 min-w-10">
            {formatTime(currentTime)}
          </span>
          <input
            ref={timelineSliderRef}
            type="range"
            min="0"
            max={totalDuration || 1}
            step="0.05"
            defaultValue={currentTime}
            onMouseDown={() => {
              isDraggingSliderRef.current = true;
            }}
            onTouchStart={() => {
              isDraggingSliderRef.current = true;
            }}
            onMouseUp={() => {
              isDraggingSliderRef.current = false;
            }}
            onTouchEnd={() => {
              isDraggingSliderRef.current = false;
            }}
            onChange={(e) => handleSeek(parseFloat(e.target.value))}
            className="flex-1 accent-indigo-500 cursor-pointer h-1.5 rounded-lg bg-slate-800"
          />
          <span className="text-xs font-mono text-slate-400 min-w-10 text-right">
            {formatTime(totalDuration)}
          </span>
        </div>

        {/* Primary Controls & Speed */}
        <div className="flex items-center justify-between pt-1 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlayPause}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              onClick={() => handleSeek(0)}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Playback Speed */}
            <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800">
              {[0.5, 1, 1.5, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => {
                    setPlaybackSpeed(spd);
                    playbackSpeedRef.current = spd;
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-bold transition ${
                    playbackSpeed === spd
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Quick Zoom & Ripple sliders */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Zoom:</span>
              <input
                type="range"
                min="1.3"
                max="2.8"
                step="0.1"
                value={zoomIntensity}
                onChange={(e) => setZoomIntensity(parseFloat(e.target.value))}
                className="w-20 accent-indigo-500"
              />
              <span className="font-mono text-indigo-400 font-bold">{zoomIntensity}x</span>
            </div>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input
                type="checkbox"
                checked={showRipples}
                onChange={(e) => setShowRipples(e.target.checked)}
                className="rounded accent-indigo-500"
              />
              <span>Ripples</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer text-slate-300">
              <input
                type="checkbox"
                checked={showSubtitles}
                onChange={(e) => setShowSubtitles(e.target.checked)}
                className="rounded accent-indigo-500"
              />
              <span>Captions</span>
            </label>

            {/* Mac Frame Toggle */}
            <button
              onClick={() => setWindowFrame(windowFrame === 'macos' ? 'none' : 'macos')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                windowFrame === 'macos'
                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
              }`}
            >
              <Laptop className="w-3 h-3" />
              <span>macOS Frame</span>
            </button>
          </div>
        </div>

        {/* Refinement Deck: Studio Wallpaper & Sound Profiles */}
        <div className="grid grid-cols-2 gap-4 pt-1">
          {/* 1. Wallpaper Presets */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <ImageIcon className="w-3 h-3 text-indigo-400" />
              Studio Wallpaper Background
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {WALLPAPERS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setWallpaper(w.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border flex-shrink-0 ${
                    wallpaper === w.id
                      ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-sm'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Sound Design & Ambient Chords */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Volume2 className="w-3 h-3 text-indigo-400" />
                Audio & Narration
              </span>

              <div className="flex items-center gap-2">
                {/* AI Voice Toggle */}
                <button
                  onClick={() => {
                    const next = !enableVoiceNarration;
                    setEnableVoiceNarration(next);
                    if (!next) sound.stopSpeaking();
                  }}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    enableVoiceNarration
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  title="Toggle real-time AI speech voiceover narration for each step"
                >
                  {enableVoiceNarration ? <Mic className="w-3 h-3" /> : <MicOff className="w-3 h-3" />}
                  <span>{enableVoiceNarration ? 'AI Voice: ON' : 'AI Voice: OFF'}</span>
                </button>

                {/* Ambient Music Toggle */}
                <button
                  onClick={() => setAmbientMusic(!ambientMusic)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold transition ${
                    ambientMusic
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  title="Synthesize relaxing ambient keynote music chords in background"
                >
                  <Music className="w-3 h-3" />
                  <span>{ambientMusic ? 'Music: ON' : 'Music: OFF'}</span>
                </button>
              </div>
            </div>

            {/* Neural Voice Selection Pills */}
            {enableVoiceNarration && (
              <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 font-semibold px-1">Voice:</span>
                {[
                  { id: 'en-US-JennyNeural', label: 'Jenny (Warm & Natural)' },
                  { id: 'en-US-GuyNeural', label: 'Guy (Conversational)' },
                  { id: 'en-US-AriaNeural', label: 'Aria (Keynote Pro)' }
                ].map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVoice(v.id);
                      sound.speakNarration(
                        v.id === 'en-US-JennyNeural'
                          ? 'This is Jenny, speaking with smooth natural tone.'
                          : v.id === 'en-US-GuyNeural'
                          ? 'This is Guy, ready for your launch walkthrough.'
                          : 'This is Aria, presenting your product demo.',
                        v.id
                      );
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition truncate flex-1 ${
                      selectedVoice === v.id
                        ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}

            {/* Click Sound Pack selector */}
            <div className="flex items-center gap-1.5">
              {SOUND_PROFILES.map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => {
                    setSoundProfile(sp.id);
                    sound.playClick(sp.id);
                  }}
                  className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold border transition text-center truncate ${
                    soundProfile === sp.id
                      ? 'border-indigo-500 bg-indigo-500/20 text-white shadow-sm'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isStandaloneTab) {
    return content;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-6xl h-[92vh] bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {content}
      </div>
    </div>
  );
};
