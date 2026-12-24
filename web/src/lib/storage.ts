/**
 * ClickFlow - Local Storage & Project Repository
 */

import { DemoProject } from '@/types/demo';
import { stripeScreen1, stripeScreen2, stripeScreen3, linearScreen1, linearScreen2 } from './sampleScreens';

const STORAGE_KEY_PROJECTS = 'clickflow_projects_v1';
const STORAGE_KEY_ACTIVE = 'clickflow_active_project_id';

export const SAMPLE_PROJECTS: DemoProject[] = [
  {
    id: 'demo-stripe-billing',
    title: 'Stripe Billing & Subscriptions Walkthrough',
    description: 'Learn how customers activate recurring subscriptions and review real-time revenue.',
    brandColor: '#6366f1',
    theme: 'dark',
    aspectRatio: '16:9',
    showWatermark: true,
    cta: {
      enabled: true,
      title: 'Accelerate Your SaaS Billing',
      description: 'Start processing recurring subscriptions with zero custom checkout engineering.',
      buttonText: 'Try ClickFlow Free',
      buttonUrl: 'https://github.com',
      collectEmail: true,
      enableRating: true,
      secondaryButtonText: 'Read the Docs',
      secondaryButtonUrl: '#'
    },
    videoSettings: {
      zoomIntensity: 2.1,
      cursorSmoothing: true,
      cursorStyle: 'apple',
      showClickRipples: true,
      showSubtitles: true,
      transitionCurve: 'spring',
      fps: 60,
      resolution: '1080p',
      backgroundPad: 48,
      wallpaper: 'sequoia',
      windowFrame: 'macos',
      soundProfile: 'apple',
      ambientMusic: true
    },
    steps: [
      {
        id: 'step-stripe-1',
        index: 0,
        screenshot: stripeScreen1,
        caption: 'Create New Subscription',
        description: 'From your Stripe overview dashboard, click "+ Create Subscription" to start a new recurring plan.',
        hotspot: {
          xPercent: 90.0,
          yPercent: 12.8,
          radius: 28,
          style: 'beacon'
        },
        tooltipPosition: 'bottom',
        zoomScale: 2.2,
        durationSec: 3.5,
        redactions: [
          // Mask sensitive revenue figures if desired
          { id: 'r1', x: 19.3, y: 24.5, width: 14, height: 4, blurRadius: 8 }
        ],
        voiceoverText: 'First, navigate to your Billing Overview dashboard and click the Create Subscription button in the top right corner.',
        ctaText: 'Next Step'
      },
      {
        id: 'step-stripe-2',
        index: 1,
        screenshot: stripeScreen2,
        caption: 'Select Customer & Pro Scale Tier',
        description: 'Choose customer Sarah Connor, select the Pro Scale tier ($99/mo), and click "Confirm & Activate Plan".',
        hotspot: {
          xPercent: 62.0,
          yPercent: 79.2,
          radius: 30,
          style: 'spotlight'
        },
        tooltipPosition: 'top',
        zoomScale: 2.0,
        durationSec: 3.8,
        redactions: [],
        voiceoverText: 'Select the customer, pick the Pro Scale pricing plan, and confirm the activation with one click.',
        ctaText: 'Activate Plan'
      },
      {
        id: 'step-stripe-3',
        index: 2,
        screenshot: stripeScreen3,
        caption: 'Instant Confirmation & Customer Portal',
        description: 'The subscription is live! Click "Launch Customer Portal" to preview the customer billing experience.',
        hotspot: {
          xPercent: 30.8,
          yPercent: 66.5,
          radius: 28,
          style: 'glow'
        },
        tooltipPosition: 'right',
        zoomScale: 2.1,
        durationSec: 3.5,
        redactions: [],
        voiceoverText: 'Subscription confirmed! The customer portal and webhook events are instantly delivered.',
        ctaText: 'Launch Portal'
      }
    ],
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now(),
    analytics: {
      views: 1420,
      completions: 890,
      ctaClicks: 340,
      stepDropoffs: {
        'step-stripe-1': 1420,
        'step-stripe-2': 1180,
        'step-stripe-3': 890
      }
    }
  },
  {
    id: 'demo-linear-ai',
    title: 'Linear AI Issue Automation & Triage',
    description: 'Experience how autonomous engineering agents decompose tasks and open pull requests.',
    brandColor: '#5e6ad2',
    theme: 'midnight',
    aspectRatio: '16:9',
    showWatermark: false,
    cta: {
      enabled: true,
      title: 'Automate Your Engineering Sprints',
      description: 'Ship 10x faster with AI-augmented issue planning and auto-zoomed launch updates.',
      buttonText: 'Claim Early Access',
      buttonUrl: 'https://linear.app',
      collectEmail: true,
      enableRating: true
    },
    videoSettings: {
      zoomIntensity: 2.2,
      cursorSmoothing: true,
      cursorStyle: 'apple',
      showClickRipples: true,
      showSubtitles: true,
      transitionCurve: 'spring',
      fps: 60,
      resolution: '1080p',
      backgroundPad: 48,
      wallpaper: 'aurora',
      windowFrame: 'macos',
      soundProfile: 'mechanical',
      ambientMusic: true
    },
    steps: [
      {
        id: 'step-linear-1',
        index: 0,
        screenshot: linearScreen1,
        caption: 'Create New AI Sprint Task',
        description: 'Click "+ New Issue" in the top navigation to trigger the AI Co-pilot assistant.',
        hotspot: {
          xPercent: 93.0,
          yPercent: 2.8,
          radius: 26,
          style: 'beacon'
        },
        tooltipPosition: 'bottom',
        zoomScale: 2.3,
        durationSec: 3.2,
        redactions: [],
        voiceoverText: 'Open your sprint board and click New Issue in the top right corner.',
        ctaText: 'Next'
      },
      {
        id: 'step-linear-2',
        index: 1,
        screenshot: linearScreen2,
        caption: 'AI Decomposition & Instant Dispatch',
        description: 'Review the automatically generated sub-tasks and click "Create & Run Task".',
        hotspot: {
          xPercent: 67.0,
          yPercent: 76.5,
          radius: 28,
          style: 'glow'
        },
        tooltipPosition: 'top',
        zoomScale: 2.0,
        durationSec: 3.6,
        redactions: [],
        voiceoverText: 'Let the AI decompose the technical spec, assign the agent, and dispatch the task.',
        ctaText: 'Dispatch'
      }
    ],
    createdAt: Date.now() - 43200000,
    updatedAt: Date.now(),
    analytics: {
      views: 740,
      completions: 512,
      ctaClicks: 198,
      stepDropoffs: {
        'step-linear-1': 740,
        'step-linear-2': 512
      }
    }
  }
];

export class StorageService {
  public static getProjects(): DemoProject[] {
    if (typeof window === 'undefined') return SAMPLE_PROJECTS;
    try {
      const data = localStorage.getItem(STORAGE_KEY_PROJECTS);
      if (!data) {
        localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(SAMPLE_PROJECTS));
        return SAMPLE_PROJECTS;
      }
      return JSON.parse(data);
    } catch {
      return SAMPLE_PROJECTS;
    }
  }

  public static getActiveProjectId(): string {
    if (typeof window === 'undefined') return SAMPLE_PROJECTS[0].id;
    try {
      const id = localStorage.getItem(STORAGE_KEY_ACTIVE);
      if (id) return id;
      return SAMPLE_PROJECTS[0].id;
    } catch {
      return SAMPLE_PROJECTS[0].id;
    }
  }

  public static setActiveProjectId(id: string) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE, id);
    } catch (err) {
      console.error('Failed to set active project id', err);
    }
  }

  public static getProjectById(id: string): DemoProject | null {
    const projects = this.getProjects();
    return projects.find(p => p.id === id) || null;
  }

  private static _saveTimeout: any = null;

  public static saveProject(project: DemoProject, immediate = false) {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE, project.id);
    } catch (e) {}

    const writeToStorage = () => {
      try {
        const projects = this.getProjects();
        const index = projects.findIndex(p => p.id === project.id);
        if (index >= 0) {
          projects[index] = { ...project, updatedAt: Date.now() };
        } else {
          projects.unshift({ ...project, updatedAt: Date.now() });
        }
        localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
      } catch (err) {
        console.error('Failed to save project', err);
      }
    };

    if (immediate) {
      if (this._saveTimeout) clearTimeout(this._saveTimeout);
      this._saveTimeout = null;
      writeToStorage();
    } else {
      if (this._saveTimeout) clearTimeout(this._saveTimeout);
      this._saveTimeout = setTimeout(writeToStorage, 250);
    }
  }

  public static deleteProject(id: string): DemoProject[] {
    if (typeof window === 'undefined') return [];
    try {
      const projects = this.getProjects().filter(p => p.id !== id);
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
      if (projects.length > 0) {
        this.setActiveProjectId(projects[0].id);
      }
      return projects;
    } catch {
      return [];
    }
  }

  public static createNewProject(title = 'New Product Demo'): DemoProject {
    const newProj: DemoProject = {
      id: 'proj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      title,
      description: 'An interactive walkthrough of our application.',
      brandColor: '#6366f1',
      theme: 'dark',
      aspectRatio: '16:9',
      showWatermark: true,
      cta: {
        enabled: true,
        title: 'Ready to take the next step?',
        description: 'Join thousands of users building faster.',
        buttonText: 'Get Started Free',
        buttonUrl: '#',
        collectEmail: true,
        enableRating: true
      },
      videoSettings: {
        zoomIntensity: 2.0,
        cursorSmoothing: true,
        cursorStyle: 'apple',
        showClickRipples: true,
        showSubtitles: true,
        transitionCurve: 'spring',
        fps: 60,
        resolution: '1080p',
        backgroundPad: 48,
        wallpaper: 'sequoia',
        windowFrame: 'macos',
        soundProfile: 'apple',
        ambientMusic: true
      },
      steps: [
        {
          id: 'step_' + Date.now(),
          index: 0,
          screenshot: stripeScreen1,
          caption: 'Getting Started',
          description: 'Click on the highlighted button to proceed with the walkthrough.',
          hotspot: {
            xPercent: 90.0,
            yPercent: 12.8,
            radius: 28,
            style: 'beacon'
          },
          tooltipPosition: 'bottom',
          zoomScale: 2.0,
          durationSec: 3.5,
          redactions: [],
          voiceoverText: 'Welcome! Click the highlighted button to begin.'
        }
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      analytics: {
        views: 0,
        completions: 0,
        ctaClicks: 0,
        stepDropoffs: {}
      }
    };

    this.saveProject(newProj);
    return newProj;
  }

  public static importFromRecorderSession(session: {
    id: string;
    title: string;
    videoUrl?: string;
    steps: Array<{
      id: string;
      screenshot: string;
      beforeScreenshot?: string;
      xPercent: number;
      yPercent: number;
      caption?: string;
      description?: string;
      zoomScale?: number;
      durationMs?: number;
      panOffsetY?: number;
      scrollGlide?: boolean;
      isOutroStep?: boolean;
      isScrollStep?: boolean;
      scrollAnchor?: 'top' | 'mid' | 'bottom' | 'target';
      hotspotStyle?: string;
      pageUrl?: string;
      scrollY?: number;
      prevScrollY?: number;
      deltaScroll?: number;
      stickyHeaderHeight?: number;
    }>;
  }): DemoProject {
    const newProj: DemoProject = {
      id: 'proj_' + (session.id || Date.now()),
      title: session.title || 'Recorded Product Tour',
      description: 'Captured via ClickFlow Chrome Extension.',
      brandColor: '#6366f1',
      theme: 'dark',
      aspectRatio: '16:9',
      showWatermark: true,
      cta: {
        enabled: true,
        title: 'Enjoyed this walkthrough?',
        description: 'See the full product in action or talk to our team.',
        buttonText: 'Start Free Trial',
        buttonUrl: '#',
        collectEmail: true,
        enableRating: true
      },
      videoSettings: {
        zoomIntensity: 2.1,
        cursorSmoothing: true,
        cursorStyle: 'apple',
        showClickRipples: true,
        showSubtitles: true,
        transitionCurve: 'spring',
        fps: 60,
        resolution: '1080p',
        backgroundPad: 48,
        wallpaper: 'sequoia',
        windowFrame: 'macos',
        soundProfile: 'apple',
        ambientMusic: true
      },
      steps: session.steps.map((st, i) => ({
        id: st.id || `step_${Date.now()}_${i}`,
        index: i,
        screenshot: st.screenshot,
        beforeScreenshot: st.beforeScreenshot,
        caption: st.caption || `Step ${i + 1}`,
        description: st.description || 'Click to continue to the next action.',
        hotspot: {
          xPercent: st.xPercent ?? 50,
          yPercent: st.yPercent ?? 50,
          radius: 28,
          style: (st.hotspotStyle || (st.isScrollStep ? 'none' : 'beacon')) as any
        },
        tooltipPosition: 'auto',
        zoomScale: st.zoomScale || (st.isScrollStep ? 1.0 : 2.1),
        durationSec: st.durationMs ? Math.round(st.durationMs / 100) / 10 : 3.5,
        redactions: [],
        voiceoverText: st.caption || '',
        panOffsetY: st.panOffsetY || 0,
        scrollGlide: st.scrollGlide || false,
        isOutroStep: st.isOutroStep || false,
        isScrollStep: st.isScrollStep || false,
        scrollAnchor: st.scrollAnchor || (st.isScrollStep ? 'target' : undefined),
        pageUrl: st.pageUrl,
        scrollY: st.scrollY,
        prevScrollY: st.prevScrollY,
        deltaScroll: st.deltaScroll,
        stickyHeaderHeight: st.stickyHeaderHeight
      })),
      videoUrl: session.videoUrl,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      analytics: {
        views: 0,
        completions: 0,
        ctaClicks: 0,
        stepDropoffs: {}
      }
    };

    this.saveProject(newProj);
    return newProj;
  }
}
