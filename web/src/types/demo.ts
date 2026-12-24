/**
 * ClickFlow - Types & Data Models (Expanded Studio Edition)
 */

export type HotspotStyle = 'beacon' | 'glow' | 'minimal' | 'spotlight' | 'target' | 'none';
export type TooltipPosition = 'auto' | 'top' | 'bottom' | 'left' | 'right' | 'none';
export type AspectRatio = '16:9' | '4:3' | '1:1' | '9:16';
export type PlayerTheme = 'dark' | 'light' | 'midnight' | 'glass';
export type WindowFrameStyle = 'macos' | 'minimal' | 'none';
export type SoundProfile = 'apple' | 'mechanical' | 'pop' | 'futuristic';
export type WallpaperPreset = 'sequoia' | 'aurora' | 'sunset' | 'midnight' | 'cyber' | 'studio';

export interface RedactionBox {
  id: string;
  x: number; // percentage (0 to 100)
  y: number; // percentage (0 to 100)
  width: number; // percentage (0 to 100)
  height: number; // percentage (0 to 100)
  blurRadius: number; // in pixels
}

export interface DemoStep {
  id: string;
  index: number;
  screenshot: string; // Data URL or Image URL
  beforeScreenshot?: string; // Data URL of pristine un-scrolled starting view before manual scroll
  caption: string;
  description: string;
  hotspot: {
    xPercent: number; // 0 to 100
    yPercent: number; // 0 to 100
    radius: number; // in pixels
    style: HotspotStyle;
  };
  tooltipPosition: TooltipPosition;
  zoomScale: number; // 1.2 to 3.0
  durationSec: number; // for video rendering, e.g. 3.5s
  redactions: RedactionBox[];
  voiceoverText?: string;
  ctaText?: string; // optional step button text
  panOffsetY?: number; // optional vertical pan/scroll offset percentage (-80 to +40)
  scrollGlide?: boolean; // smooth cinematic vertical scroll glide from top (0%) down to panOffsetY
  isOutroStep?: boolean; // destination / completion showcase card
  isScrollStep?: boolean; // dedicated scroll showcase step (no click cursor/ripple)
  scrollAnchor?: 'top' | 'mid' | 'bottom' | 'target'; // scroll anchor positioning preset
  pageUrl?: string; // URL of the page where this step was captured
  scrollY?: number; // Scroll offset in pixels at time of capture (end scroll position)
  prevScrollY?: number; // Scroll offset in pixels before scroll started
  deltaScroll?: number; // Net physical scroll distance in pixels
  stickyHeaderHeight?: number; // Height of fixed/sticky top navigation bar in pixels
}

export interface ProjectCTA {
  enabled: boolean;
  title: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
  collectEmail: boolean;
  enableRating: boolean; // Interactive 5-star rating on end screen
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
}

export interface VideoSettings {
  zoomIntensity: number; // 1.2 - 2.8
  cursorSmoothing: boolean;
  cursorStyle: 'apple' | 'default' | 'glow';
  showClickRipples: boolean;
  showSubtitles: boolean;
  transitionCurve: 'spring' | 'easeInOut' | 'linear';
  fps: 30 | 60 | 120;
  resolution: '1080p' | '2k' | '4k';
  backgroundPad: number; // padding around app for aesthetic video frame
  wallpaper: WallpaperPreset;
  windowFrame: WindowFrameStyle;
  soundProfile: SoundProfile;
  ambientMusic: boolean; // Synthesized keynote ambient pad
  voiceName?: string; // Natural AI speech voice (e.g. en-US-JennyNeural, en-US-GuyNeural, en-US-AriaNeural)
}

export interface DemoProject {
  id: string;
  title: string;
  description: string;
  brandColor: string;
  theme: PlayerTheme;
  aspectRatio: AspectRatio;
  showWatermark: boolean;
  cta: ProjectCTA;
  videoSettings: VideoSettings;
  steps: DemoStep[];
  videoUrl?: string; // High-res 60 FPS recorded tab video stream for launch video advertisement
  createdAt: number;
  updatedAt: number;
  analytics?: {
    views: number;
    completions: number;
    ctaClicks: number;
    ratingAverage?: number;
    ratingCount?: number;
    stepDropoffs: Record<string, number>;
  };
}

export type ViewMode = 'editor' | 'interactive_player' | 'video_preview' | 'analytics';
