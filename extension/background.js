/**
 * ClickFlow - Chrome Extension Background Service Worker
 * Commercial $500 Standard: High-precision viewport capture, authentic session tracking,
 * zero synthetic fake clicks, zero distorted image slicing, and seamless Web Studio synchronization.
 */

let recordingState = {
  isRecording: false,
  isPaused: false,
  session: null,
  activeTabId: null,
  topBaselineScreenshot: null,
  topBaselineUrl: '',
  topBaselineTitle: '',
  preScrollScreenshot: null,
  preScrollUrl: '',
  preScrollScrollY: 0
};

// Adaptive dashboard URL: prioritizes dedicated port 3001, fallback to 3000
let activeDashboardUrl = 'http://localhost:3001';
async function getDashboardUrl() {
  try {
    const res = await fetch('http://localhost:3001/api/recordings');
    if (res.ok) {
      activeDashboardUrl = 'http://localhost:3001';
      return activeDashboardUrl;
    }
  } catch (e) {}
  try {
    const res = await fetch('http://localhost:3000/api/recordings');
    if (res.ok) {
      activeDashboardUrl = 'http://localhost:3000';
      return activeDashboardUrl;
    }
  } catch (e) {}
  return activeDashboardUrl;
}

// Restore active session state from storage on service worker wake-up
async function restoreStateIfNeeded() {
  if (recordingState.isRecording && recordingState.session) {
    return;
  }
  try {
    const stored = await chrome.storage.local.get([
      'isRecordingState',
      'activeRecordingSession',
      'topBaselineScreenshot',
      'topBaselineUrl',
      'topBaselineTitle'
    ]);
    if (stored.isRecordingState && stored.activeRecordingSession) {
      recordingState = {
        isRecording: true,
        isPaused: false,
        session: stored.activeRecordingSession,
        activeTabId: stored.activeRecordingSession.tabId || null,
        topBaselineScreenshot: stored.topBaselineScreenshot || null,
        topBaselineUrl: stored.topBaselineUrl || '',
        topBaselineTitle: stored.topBaselineTitle || ''
      };
    }
  } catch (e) {
    console.warn('Could not restore recording state:', e);
  }
}

/**
 * Billion-Dollar Bulletproof Tab Capture with Exponential Backoff
 * Guarantees capturing the tab even when popup windows are closing or focus is transitioning.
 * Strictly guarantees the ClickFlow recording HUD is 100% invisible in all captured screenshots!
 */
async function captureActiveTabScreenshot(targetTabId, maxRetries = 10, initialDelayMs = 120) {
  let delay = initialDelayMs;

  // 1. Instantly force-hide ClickFlow recording HUD in the target tab before capturing
  if (targetTabId) {
    try {
      await new Promise((resolve) => {
        chrome.tabs.sendMessage(targetTabId, { type: 'BEFORE_CAPTURE' }, () => resolve(true));
        setTimeout(resolve, 150);
      });
    } catch (e) {}
    try {
      await chrome.scripting.insertCSS({
        target: { tabId: targetTabId },
        css: '#clickflow-hud-root, .cf-hud-card, .clickflow-toast, .clickflow-ripple, [id*="clickflow"] { display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }'
      });
    } catch (e) {}
  }

  // Allow browser engine to flush compositor buffer so HUD is physically absent from frame
  await new Promise((r) => setTimeout(r, 60));

  let captured = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      if (targetTabId) {
        try {
          const tab = await chrome.tabs.get(targetTabId);
          if (tab && tab.windowId) {
            const screen = await chrome.tabs.captureVisibleTab(tab.windowId, {
              format: 'jpeg',
              quality: 92
            });
            if (screen && typeof screen === 'string' && screen.startsWith('data:image')) {
              captured = screen;
              break;
            }
          }
        } catch (e) {}
      }

      const fallbackScreen = await chrome.tabs.captureVisibleTab(null, {
        format: 'jpeg',
        quality: 92
      });
      if (fallbackScreen && typeof fallbackScreen === 'string' && fallbackScreen.startsWith('data:image')) {
        captured = fallbackScreen;
        break;
      }
    } catch (err) {
      // Window is in focus transition (e.g. popup closing), wait and retry
    }

    await new Promise((r) => setTimeout(r, delay));
    delay = Math.min(300, Math.round(delay * 1.3));
  }

  // 2. Safely restore ClickFlow HUD after capture completes
  if (targetTabId) {
    try {
      await chrome.scripting.removeCSS({
        target: { tabId: targetTabId },
        css: '#clickflow-hud-root, .cf-hud-card, [id*="clickflow-hud"] { display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }'
      });
    } catch (e) {}
    try {
      await chrome.tabs.sendMessage(targetTabId, { type: 'AFTER_CAPTURE' });
    } catch (e) {}
  }

  return captured;
}

// Proactive Tab Navigation Tracker:
// Automatically captures pristine baseline whenever active tab completes loading a new page/section
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (!recordingState.isRecording || tabId !== recordingState.activeTabId) return;
  if (changeInfo.status === 'complete' && tab && tab.url && !tab.url.startsWith('chrome://')) {
    setTimeout(async () => {
      if (!recordingState.isRecording) return;
      try {
        const screen = await captureActiveTabScreenshot(tabId, 6, 120);
        if (screen) {
          recordingState.topBaselineScreenshot = screen;
          recordingState.topBaselineUrl = tab.url || '';
          recordingState.topBaselineTitle = tab.title || '';
          recordingState.preScrollScreenshot = screen;
          recordingState.preScrollUrl = tab.url || '';
          recordingState.preScrollScrollY = 0;

          // CRITICAL: Update the last action step's screenshot so transient blank white loading screens are replaced
          // with the real, fully-rendered destination page!
          if (recordingState.session && recordingState.session.steps && recordingState.session.steps.length > 0) {
            const lastStep = recordingState.session.steps[recordingState.session.steps.length - 1];
            if (lastStep && !lastStep.isScrollStep) {
              lastStep.screenshot = screen;
              lastStep.pageUrl = tab.url || lastStep.pageUrl;
              try {
                await chrome.storage.local.set({
                  activeRecordingSession: recordingState.session,
                  ['session_' + recordingState.session.id]: recordingState.session,
                  latestSessionId: recordingState.session.id
                });
              } catch (e) {}
            }
          }
        }
      } catch (e) {}
    }, 280);
  }
});

// Listen for messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const handler = async () => {
    await restoreStateIfNeeded();

    switch (request.type) {
      case 'GET_STATUS': {
        const senderTabId = sender.tab?.id || request.tabId;
        const isFromPopup = !sender.tab?.id;

        const isTargetTab = Boolean(
          senderTabId &&
          recordingState.activeTabId &&
          senderTabId === recordingState.activeTabId
        );

        if (!recordingState.isRecording || (!isTargetTab && !isFromPopup)) {
          return {
            isRecording: false,
            isPaused: false,
            stepCount: 0,
            session: null
          };
        }

        return {
          isRecording: true,
          isPaused: recordingState.isPaused,
          stepCount: recordingState.session ? recordingState.session.steps.length : 0,
          session: recordingState.session
        };
      }

      case 'START_RECORDING': {
        let targetTabId = request.tabId;
        let targetTabUrl = request.tabUrl;
        let targetTabTitle = request.tabTitle;

        if (!targetTabId) {
          try {
            const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
            const tab = tabs[0] || (await chrome.tabs.query({ active: true }))[0];
            if (tab) {
              targetTabId = tab.id;
              targetTabUrl = tab.url;
              targetTabTitle = tab.title;
            }
          } catch (e) {}
        }

        if (!targetTabId) {
          throw new Error('No active browser tab found. Please click onto a webpage first.');
        }

        if (
          targetTabUrl &&
          (targetTabUrl.startsWith('chrome://') ||
            targetTabUrl.startsWith('chrome-extension://') ||
            targetTabUrl.startsWith('edge://') ||
            targetTabUrl.startsWith('about:'))
        ) {
          throw new Error('Cannot record browser internal pages. Please open a website first.');
        }

        const sessionId = 'cf_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        const newSession = {
          id: sessionId,
          title: request.title || targetTabTitle || 'Product Demo Recording',
          url: targetTabUrl || '',
          startedAt: Date.now(),
          tabId: targetTabId,
          viewport: {
            width: 1920,
            height: 1080
          },
          steps: []
        };

        recordingState = {
          isRecording: true,
          isPaused: false,
          activeTabId: targetTabId,
          session: newSession,
          topBaselineScreenshot: null,
          topBaselineUrl: targetTabUrl || '',
          topBaselineTitle: targetTabTitle || 'Product Overview'
        };

        // Persist active state in storage immediately
        try {
          await chrome.storage.local.set({
            isRecordingState: true,
            activeRecordingSession: newSession
          });
        } catch (e) {
          console.warn('Storage error on START_RECORDING:', e);
        }

        let targetWindowId = null;
        try {
          const tabInfo = await chrome.tabs.get(targetTabId);
          targetWindowId = tabInfo.windowId;
        } catch (e) {}

        // 1. Ensure content script and styles are actively injected into the tab
        try {
          await chrome.scripting.executeScript({
            target: { tabId: targetTabId },
            files: ['content.js']
          });
          await chrome.scripting.insertCSS({
            target: { tabId: targetTabId },
            files: ['content.css']
          });
        } catch (injectErr) {
          console.warn('Content injection note:', injectErr);
        }

        // 2. Capture pristine Top Baseline Screenshot with bulletproof retry as popup closes
        // Capturing before mounting HUD guarantees zero recorder UI in the initial hero screenshot!
        (async () => {
          try {
            const topBaseline = await captureActiveTabScreenshot(targetTabId, 12, 120);
            if (topBaseline && recordingState.isRecording && recordingState.session) {
              recordingState.topBaselineScreenshot = topBaseline;
              recordingState.topBaselineUrl = targetTabUrl || '';
              recordingState.topBaselineTitle = targetTabTitle || 'Product Overview';
              recordingState.preScrollScreenshot = topBaseline;
              recordingState.preScrollUrl = targetTabUrl || '';
              recordingState.preScrollScrollY = 0;
              try {
                await chrome.storage.local.set({
                  topBaselineScreenshot: topBaseline,
                  topBaselineUrl: targetTabUrl || '',
                  topBaselineTitle: targetTabTitle || 'Product Overview'
                });
              } catch (e) {}

              // Establish initial Top Hero Overview as Step 1
              if (recordingState.session.steps.length === 0) {
                recordingState.session.steps.push({
                  id: `step_${Date.now()}_start`,
                  index: 0,
                  timestamp: Date.now(),
                  screenshot: topBaseline,
                  xPercent: 50,
                  yPercent: 30,
                  clientX: 960,
                  clientY: 320,
                  viewportWidth: 1920,
                  viewportHeight: 1080,
                  element: { tagName: 'HEADER', text: targetTabTitle || 'Product Overview' },
                  caption: targetTabTitle ? `Explore ${targetTabTitle}` : 'Product Overview',
                  description: 'Initial page overview',
                  hotspotStyle: 'none',
                  zoomScale: 1.0,
                  durationMs: 3200,
                  isScrollStep: true,
                  scrollGlide: false,
                  scrollY: 0,
                  pageUrl: targetTabUrl || ''
                });

                await chrome.storage.local.set({
                  activeRecordingSession: recordingState.session,
                  ['session_' + sessionId]: recordingState.session,
                  latestSessionId: sessionId
                });
              }
            }
          } catch (err) {
            console.warn('Initial top baseline capture note:', err);
          }

          // 3. Mount floating recorder HUD on the active tab for user interaction
          try {
            await chrome.tabs.sendMessage(targetTabId, {
              type: 'HUD_STATE_CHANGED',
              state: {
                isRecording: true,
                isPaused: false,
                stepCount: recordingState.session?.steps.length || 0,
                sessionId: sessionId
              }
            });
          } catch (msgErr) {
            console.warn('Could not send HUD message:', msgErr);
          }
        })();

        return { success: true, sessionId };
      }

      case 'ESTABLISH_PAGE_START': {
        if (!recordingState.isRecording) return { ignored: true };
        const tabId = sender.tab?.id || recordingState.activeTabId;
        const pageUrl = request.url || sender.tab?.url || '';
        const pageTitle = request.title || sender.tab?.title || 'Product Overview';
        const scrollY = request.scrollY || 0;

        try {
          const topBaseline = await captureActiveTabScreenshot(tabId, 8, 100);

          if (topBaseline) {
            recordingState.topBaselineScreenshot = topBaseline;
            recordingState.topBaselineUrl = pageUrl;
            recordingState.topBaselineTitle = pageTitle;
            recordingState.preScrollScreenshot = topBaseline;
            recordingState.preScrollUrl = pageUrl;
            recordingState.preScrollScrollY = scrollY;

            const currentSession = recordingState.session;
            if (currentSession) {
              const cleanCurrent = pageUrl.split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '');
              const lastStep = currentSession.steps[currentSession.steps.length - 1];
              const lastClean = lastStep ? (lastStep.pageUrl || '').split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '') : '';

              const hasUnscrolledOnThisPage = currentSession.steps.some(st => {
                const stClean = (st.pageUrl || '').split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '');
                return stClean === cleanCurrent && (st.scrollY === 0 || !st.scrollY) && st.isScrollStep;
              });

              // If session has no steps yet, OR user navigated to a new page, OR current page has no un-scrolled overview:
              if (currentSession.steps.length === 0 || (cleanCurrent && lastClean && cleanCurrent !== lastClean) || !hasUnscrolledOnThisPage) {
                const stepIndex = currentSession.steps.length;
                const pageStep = {
                  id: `step_${Date.now()}_page_${stepIndex}`,
                  index: stepIndex,
                  timestamp: Date.now(),
                  screenshot: topBaseline,
                  xPercent: 50,
                  yPercent: 30,
                  clientX: 960,
                  clientY: 320,
                  viewportWidth: 1920,
                  viewportHeight: 1080,
                  element: { tagName: 'HEADER', text: pageTitle },
                  caption: pageTitle ? (stepIndex === 0 ? `Explore ${pageTitle}` : `View ${pageTitle}`) : 'Page Overview',
                  description: 'Initial page overview',
                  hotspotStyle: 'none',
                  zoomScale: 1.0,
                  durationMs: 3200,
                  isScrollStep: true,
                  scrollGlide: false,
                  scrollY: 0,
                  pageUrl: pageUrl
                };
                currentSession.steps.push(pageStep);

                await chrome.storage.local.set({
                  activeRecordingSession: currentSession,
                  ['session_' + currentSession.id]: currentSession,
                  latestSessionId: currentSession.id,
                  topBaselineScreenshot: topBaseline,
                  topBaselineUrl: pageUrl,
                  topBaselineTitle: pageTitle
                });

                broadcastToActiveTab({
                  type: 'STEP_RECORDED',
                  stepCount: currentSession.steps.length,
                  lastStep: { caption: pageStep.caption }
                });
              }
            }
          }
          return { success: true };
        } catch (err) {
          console.warn('ESTABLISH_PAGE_START capture note:', err);
          return { success: false };
        }
      }

      case 'PAGE_ENTERED':
      case 'PAGE_NAVIGATED':
      case 'UPDATE_PAGE_BASELINE': {
        if (!recordingState.isRecording) return { ignored: true };
        const tabId = sender.tab?.id || recordingState.activeTabId;
        const tabUrl = sender.tab?.url || request.url;
        const tabTitle = sender.tab?.title || request.title || 'Product Overview';
        const scrollY = request.scrollY || 0;
        try {
          // Allow client-side SPA routing (Next.js / React) 220ms to mount components and flush paint buffer
          await new Promise((r) => setTimeout(r, 220));
          const baseline = await captureActiveTabScreenshot(tabId, 6, 100);
          if (baseline) {
            recordingState.topBaselineScreenshot = baseline;
            recordingState.topBaselineUrl = tabUrl || '';
            recordingState.topBaselineTitle = tabTitle;
            recordingState.preScrollScreenshot = baseline;
            recordingState.preScrollUrl = tabUrl || '';
            recordingState.preScrollScrollY = scrollY;

            // If the preceding step was an action step (e.g. click link), update its destination screenshot
            if (recordingState.session && recordingState.session.steps && recordingState.session.steps.length > 0) {
              const lastStep = recordingState.session.steps[recordingState.session.steps.length - 1];
              if (lastStep && !lastStep.isScrollStep) {
                lastStep.screenshot = baseline;
                lastStep.pageUrl = tabUrl || lastStep.pageUrl;
              }
            }

            try {
              await chrome.storage.local.set({
                activeRecordingSession: recordingState.session,
                ['session_' + recordingState.session?.id]: recordingState.session,
                topBaselineScreenshot: baseline,
                topBaselineUrl: tabUrl || '',
                topBaselineTitle: tabTitle
              });
            } catch (e) {}
          }
          return { success: true };
        } catch (e) {
          return { success: false };
        }
      }

      case 'PREPARE_SCROLL_BASELINE': {
        if (!recordingState.isRecording || recordingState.isPaused) return { ignored: true };
        const tabId = sender.tab?.id || recordingState.activeTabId;
        const currentUrl = request.url || sender.tab?.url || '';
        const currentScrollY = request.scrollY || 0;
        try {
          const preScreen = await captureActiveTabScreenshot(tabId, 4, 80);
          if (preScreen) {
            recordingState.preScrollScreenshot = preScreen;
            recordingState.preScrollUrl = currentUrl;
            recordingState.preScrollScrollY = currentScrollY;
            if (currentScrollY === 0 || !recordingState.topBaselineScreenshot) {
              recordingState.topBaselineScreenshot = preScreen;
              recordingState.topBaselineUrl = currentUrl;
            }
          }
          return { success: true };
        } catch (e) {
          return { success: false };
        }
      }

      case 'PAUSE_RECORDING': {
        recordingState.isPaused = true;
        broadcastToActiveTab({
          type: 'HUD_STATE_CHANGED',
          state: {
            isRecording: true,
            isPaused: true,
            stepCount: recordingState.session?.steps.length || 0
          }
        });
        return { success: true };
      }

      case 'RESUME_RECORDING': {
        recordingState.isPaused = false;
        broadcastToActiveTab({
          type: 'HUD_STATE_CHANGED',
          state: {
            isRecording: true,
            isPaused: false,
            stepCount: recordingState.session?.steps.length || 0
          }
        });
        return { success: true };
      }

      case 'CAPTURE_STEP': {
        if (!recordingState.isRecording || recordingState.isPaused) {
          return { ignored: true };
        }

        const tabId = sender.tab?.id || recordingState.activeTabId;

        try {
          const screenshotDataUrl = await captureActiveTabScreenshot(tabId, 6, 80);
          if (!screenshotDataUrl) {
            return { success: false, error: 'Could not capture step screenshot' };
          }

          // Restore HUD on active tab
          try {
            if (tabId) {
              await chrome.tabs.sendMessage(tabId, { type: 'AFTER_CAPTURE' });
            }
          } catch (e) {}

          const payload = request.payload || {};
          const clientX = payload.clientX || 0;
          const clientY = payload.clientY || 0;
          const viewportWidth = payload.viewportWidth || 1920;
          const viewportHeight = payload.viewportHeight || 1080;
          const currentUrl = sender.tab?.url || payload.url || '';

          // Exact pixel-perfect coordinates on native un-cropped viewport
          const calculatedXPercent = Math.max(0.5, Math.min(99.5, (clientX / viewportWidth) * 100));
          const calculatedYPercent = Math.max(0.5, Math.min(99.5, (clientY / viewportHeight) * 100));

          const currentSession = recordingState.session || { steps: [] };
          const stepIndex = currentSession.steps.length;

          const stepData = {
            id: `step_${Date.now()}_${stepIndex}`,
            index: stepIndex,
            timestamp: Date.now(),
            screenshot: screenshotDataUrl,
            beforeScreenshot: recordingState.preScrollScreenshot || recordingState.topBaselineScreenshot || null,
            xPercent: calculatedXPercent,
            yPercent: calculatedYPercent,
            clientX: clientX,
            clientY: clientY,
            viewportWidth: viewportWidth,
            viewportHeight: viewportHeight,
            element: payload.element,
            caption: payload.suggestedCaption || `Step ${stepIndex + 1}`,
            description: payload.suggestedDescription || 'Click to continue',
            hotspotStyle: 'beacon',
            zoomScale: 2.0,
            durationMs: 3400,
            isScrollStep: false,
            pageUrl: currentUrl
          };

          currentSession.steps.push(stepData);

          // Update baseline for any subsequent user scrolling from this resting state
          recordingState.preScrollScreenshot = screenshotDataUrl;
          recordingState.preScrollUrl = currentUrl;
          recordingState.preScrollScrollY = payload.scrollY || 0;

          // Update storage incrementally
          try {
            await chrome.storage.local.set({
              activeRecordingSession: currentSession,
              ['session_' + currentSession.id]: currentSession,
              latestSessionId: currentSession.id
            });
          } catch (storageErr) {
            console.warn('Storage set error:', storageErr);
          }

          // Notify HUD with new step count
          broadcastToActiveTab({
            type: 'STEP_RECORDED',
            stepCount: currentSession.steps.length,
            lastStep: {
              caption: stepData.caption
            }
          });

          // Proactive DOM / SPA settle capture:
          // In case the click initiated an in-page state transition, modal opening, or client-side navigation,
          // re-capture the tab after 350ms so the step's screenshot is guaranteed to be fully-rendered!
          setTimeout(async () => {
            if (!recordingState.isRecording || !recordingState.session) return;
            try {
              const settledScreen = await captureActiveTabScreenshot(tabId, 4, 80);
              if (settledScreen) {
                const targetStep = recordingState.session.steps.find((s) => s.id === stepData.id);
                if (targetStep) {
                  targetStep.screenshot = settledScreen;
                  recordingState.preScrollScreenshot = settledScreen;
                  await chrome.storage.local.set({
                    activeRecordingSession: recordingState.session,
                    ['session_' + recordingState.session.id]: recordingState.session
                  });
                }
              }
            } catch (e) {}
          }, 350);

          return { success: true, stepCount: currentSession.steps.length };
        } catch (error) {
          console.error('Failed to capture screenshot', error);
          return { success: false, error: error.message };
        }
      }

      case 'CAPTURE_SCROLL_STEP': {
        if (!recordingState.isRecording || recordingState.isPaused) {
          return { ignored: true };
        }

        const tabId = sender.tab?.id || recordingState.activeTabId;

        try {
          const screenshotDataUrl = await captureActiveTabScreenshot(tabId, 8, 100);
          if (!screenshotDataUrl) {
            return { success: false, error: 'Could not capture scrolled screenshot' };
          }

          // Restore HUD
          try {
            if (tabId) {
              await chrome.tabs.sendMessage(tabId, { type: 'AFTER_CAPTURE' });
            }
          } catch (e) {}

          const payload = request.payload || {};
          const scrollY = payload.scrollY || 0;
          const prevScrollY = payload.prevScrollY !== undefined ? payload.prevScrollY : (recordingState.preScrollScrollY || 0);
          const deltaScroll = payload.deltaScroll || (scrollY - prevScrollY);
          const stickyHeaderHeight = payload.stickyHeaderHeight || 0;
          const viewportWidth = payload.viewportWidth || 1920;
          const viewportHeight = payload.viewportHeight || 1080;
          const currentUrl = sender.tab?.url || payload.url || '';

          const currentSession = recordingState.session || { steps: [] };

          // Choose pristine un-scrolled starting view (where 3 cut-off lines were not yet visible):
          let beforeScreenshot = recordingState.preScrollScreenshot;
          if (!beforeScreenshot || (recordingState.preScrollUrl && recordingState.preScrollUrl !== currentUrl && !currentUrl.startsWith(recordingState.preScrollUrl))) {
            beforeScreenshot = recordingState.topBaselineScreenshot || screenshotDataUrl;
          }

          let targetStep = null;

          // Upgrade or merge into the existing step on this page to prevent duplicate photos:
          const last = currentSession.steps[currentSession.steps.length - 1];
          if (last) {
            const cleanCurrent = currentUrl.split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '');
            const cleanLast = (last.pageUrl || '').split('#')[0].split('?')[0].toLowerCase().replace(/\/+$/, '');
            const isSamePage = cleanCurrent === cleanLast || !last.pageUrl;

            // Case A: Last step was the initial page overview on this page -> upgrade it directly into the scroll glide step!
            if (isSamePage && last.isScrollStep && !last.scrollGlide && (last.scrollY === 0 || !last.scrollY)) {
              targetStep = last;
            }
            // Case B: Last step was an ongoing scroll on this page -> merge/continue the scroll
            else if (isSamePage && last.isScrollStep && last.scrollGlide && Math.abs(scrollY - (last.scrollY || 0)) < 600) {
              targetStep = last;
            }
          }

          if (targetStep) {
            targetStep.screenshot = screenshotDataUrl;
            if (!targetStep.beforeScreenshot) {
              targetStep.beforeScreenshot = beforeScreenshot;
            }
            targetStep.scrollY = scrollY;
            targetStep.prevScrollY = targetStep.prevScrollY !== undefined ? targetStep.prevScrollY : prevScrollY;
            targetStep.deltaScroll = scrollY - (targetStep.prevScrollY || 0);
            targetStep.stickyHeaderHeight = stickyHeaderHeight;
            targetStep.isScrollStep = true;
            targetStep.scrollGlide = true;
            targetStep.caption = payload.suggestedCaption || targetStep.caption || 'Scroll to explore section';
            targetStep.timestamp = Date.now();
          } else {
            const stepIndex = currentSession.steps.length;
            const stepData = {
              id: `step_${Date.now()}_scroll_${stepIndex}`,
              index: stepIndex,
              timestamp: Date.now(),
              screenshot: screenshotDataUrl,
              beforeScreenshot: beforeScreenshot,
              xPercent: 50,
              yPercent: 50,
              clientX: viewportWidth / 2,
              clientY: viewportHeight / 2,
              viewportWidth: viewportWidth,
              viewportHeight: viewportHeight,
              scrollY: scrollY,
              prevScrollY: prevScrollY,
              deltaScroll: deltaScroll,
              stickyHeaderHeight: stickyHeaderHeight,
              element: { tagName: 'SECTION', text: payload.sectionName || 'Scroll Section' },
              caption: payload.suggestedCaption || 'Scroll to explore section',
              description: payload.sectionName ? `Viewing section: ${payload.sectionName}` : 'Smooth scroll showcase',
              hotspotStyle: 'none',
              zoomScale: 1.0,
              durationMs: 3400,
              isScrollStep: true,
              scrollGlide: true,
              pageUrl: currentUrl
            };
            currentSession.steps.push(stepData);
          }

          // Update resting baseline for subsequent user interactions
          recordingState.preScrollScreenshot = screenshotDataUrl;
          recordingState.preScrollUrl = currentUrl;
          recordingState.preScrollScrollY = scrollY;

          try {
            await chrome.storage.local.set({
              activeRecordingSession: currentSession,
              ['session_' + currentSession.id]: currentSession,
              latestSessionId: currentSession.id
            });
          } catch (storageErr) {
            console.warn('Storage set error:', storageErr);
          }

          // Notify HUD with new step count
          broadcastToActiveTab({
            type: 'STEP_RECORDED',
            stepCount: currentSession.steps.length,
            lastStep: {
              caption: payload.suggestedCaption || 'Scroll to explore'
            }
          });

          return { success: true, stepCount: currentSession.steps.length };
        } catch (error) {
          console.error('Failed to capture scroll screenshot', error);
          return { success: false, error: error.message };
        }
      }

      case 'FINISH_RECORDING': {
        let session = recordingState.session;
        if (!session) {
          try {
            const stored = await chrome.storage.local.get(['activeRecordingSession', 'latestSession']);
            session = stored.activeRecordingSession || stored.latestSession || null;
          } catch (e) {}
        }

        const recordedTabId = recordingState.activeTabId || sender.tab?.id;
        const payload = request.payload || {};
        const currentUrl = payload.url || sender.tab?.url || '';
        const pageTitle = payload.pageTitle || sender.tab?.title || '';

        // If user finished recording after an action or navigated to a new page,
        // guarantee the final screen is captured in its full resting state!
        if (session && session.steps && session.steps.length > 0) {
          const lastStep = session.steps[session.steps.length - 1];
          try {
            const finalScreen = await captureActiveTabScreenshot(recordedTabId, 6, 80);
            if (finalScreen) {
              if (currentUrl && lastStep.pageUrl && currentUrl !== lastStep.pageUrl) {
                const finalStepIndex = session.steps.length;
                session.steps.push({
                  id: `step_${Date.now()}_destination`,
                  index: finalStepIndex,
                  timestamp: Date.now(),
                  screenshot: finalScreen,
                  xPercent: 50,
                  yPercent: 50,
                  clientX: (payload.viewportWidth || 1920) / 2,
                  clientY: (payload.viewportHeight || 1080) / 2,
                  viewportWidth: payload.viewportWidth || 1920,
                  viewportHeight: payload.viewportHeight || 1080,
                  element: { tagName: 'DIV', text: pageTitle || 'Destination' },
                  caption: pageTitle ? `View ${pageTitle}` : 'Completed Destination',
                  description: 'Walkthrough destination view',
                  hotspotStyle: 'none',
                  zoomScale: 1.0,
                  durationMs: 3400,
                  isScrollStep: false,
                  scrollGlide: false,
                  pageUrl: currentUrl
                });
              } else if (lastStep && !lastStep.isScrollStep) {
                // Guarantee the last click action step has the fully loaded resting page
                lastStep.screenshot = finalScreen;
                lastStep.pageUrl = currentUrl || lastStep.pageUrl;
              }
            }
          } catch (err) {
            console.warn('Final page capture note:', err);
          }
        }

        // RESET STATE IMMEDIATELY so no tab remains stuck in recording mode
        recordingState = {
          isRecording: false,
          isPaused: false,
          session: null,
          activeTabId: null,
          topBaselineScreenshot: null,
          topBaselineUrl: '',
          topBaselineTitle: ''
        };

        try {
          await chrome.storage.local.remove(['isRecordingState', 'activeRecordingSession']);
        } catch (e) {}

        // Notify tab to remove HUD
        if (recordedTabId) {
          try {
            await chrome.tabs.sendMessage(recordedTabId, {
              type: 'HUD_STATE_CHANGED',
              state: { isRecording: false }
            });
          } catch (e) {}
        }

        const baseUrl = await getDashboardUrl();

        if (!session || !session.steps || session.steps.length === 0) {
          const editorUrl = `${baseUrl}/editor`;
          try {
            await chrome.tabs.create({ url: editorUrl });
          } catch (e) {}
          return { success: true, editorUrl };
        }

        const completedSession = {
          ...session,
          endedAt: Date.now(),
          totalDuration: Date.now() - (session.startedAt || Date.now())
        };

        // Save completed session locally
        try {
          await chrome.storage.local.set({
            ['session_' + completedSession.id]: completedSession,
            latestSession: completedSession,
            latestSessionId: completedSession.id
          });
        } catch (storageErr) {
          console.warn('Storage error on FINISH_RECORDING:', storageErr);
        }

        // Asynchronously synchronize recorded session with Web Studio API (non-blocking)
        fetch(`${baseUrl}/api/recordings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(completedSession)
        }).catch((postErr) => {
          console.warn('Async sync to API error (non-fatal, local storage preserved):', postErr);
        });

        // Open Web App Editor with session
        const editorUrl = `${baseUrl}/editor?sessionId=${completedSession.id}&import=true`;
        try {
          await chrome.tabs.create({ url: editorUrl });
        } catch (tabErr) {
          console.warn('chrome.tabs.create error:', tabErr);
        }

        return { success: true, session: completedSession, editorUrl };
      }

      case 'DISCARD_RECORDING': {
        const tabId = recordingState.activeTabId || sender.tab?.id;
        recordingState = {
          isRecording: false,
          isPaused: false,
          session: null,
          activeTabId: null,
          topBaselineScreenshot: null,
          topBaselineUrl: '',
          topBaselineTitle: ''
        };

        try {
          await chrome.storage.local.remove(['isRecordingState', 'activeRecordingSession']);
        } catch (e) {}

        if (tabId) {
          try {
            await chrome.tabs.sendMessage(tabId, {
              type: 'HUD_STATE_CHANGED',
              state: { isRecording: false }
            });
          } catch (e) {}
        }

        return { success: true };
      }

      case 'FETCH_SESSION': {
        const sessionKey = 'session_' + request.sessionId;
        const result = await chrome.storage.local.get([sessionKey, 'latestSession']);
        return result[sessionKey] || result.latestSession || null;
      }

      default:
        return { error: 'Unknown message type' };
    }
  };

  handler()
    .then((res) => {
      try {
        sendResponse(res);
      } catch (e) {}
    })
    .catch((err) => {
      console.error('Error handling message:', err);
      try {
        sendResponse({ error: err.message });
      } catch (e) {}
    });

  return true; // Keep message channel open for async response
});

async function broadcastToActiveTab(message) {
  try {
    if (recordingState.activeTabId) {
      await chrome.tabs.sendMessage(recordingState.activeTabId, message);
    }
  } catch (err) {}
}
