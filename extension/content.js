/**
 * ClickFlow - Content Script (Hardened & Resilient Edition)
 * Captures user interactions with zero runtime errors, safe IPC messaging,
 * invisible recorder overlays during screenshots, and automatic teardown on context invalidation.
 */

(function () {
  if (window.__CLICKFLOW_INITIALIZED__) return;
  window.__CLICKFLOW_INITIALIZED__ = true;

  let isRecording = false;
  let isPaused = false;
  let stepCount = 0;
  let timerInterval = null;
  let startTime = 0;
  let hudElement = null;

  /**
   * Safe check for extension runtime validity.
   * Prevents "Extension context invalidated" errors when the extension is reloaded.
   */
  function isExtensionValid() {
    try {
      return Boolean(
        typeof chrome !== 'undefined' &&
        chrome.runtime &&
        chrome.runtime.id &&
        chrome.runtime.getManifest &&
        chrome.runtime.getManifest()
      );
    } catch (e) {
      return false;
    }
  }

  function teardownIfInvalid() {
    if (!isExtensionValid()) {
      removeHud();
      try {
        window.removeEventListener('click', handlePageClick, true);
      } catch (e) {}
      return true;
    }
    return false;
  }

  /**
   * Synchronously and completely hides all ClickFlow HUD and overlay elements.
   * Forces a browser layout flush so the hidden state is immediately committed
   * to Chrome's GPU compositor before any screenshot capture occurs!
   */
  function hideHudSync() {
    const root = document.getElementById('clickflow-hud-root');
    if (root) {
      root.setAttribute('data-hidden', 'true');
      root.classList.add('cf-hud-hidden');
      root.style.setProperty('display', 'none', 'important');
      root.style.setProperty('opacity', '0', 'important');
      root.style.setProperty('visibility', 'hidden', 'important');
      root.style.setProperty('pointer-events', 'none', 'important');
    }
    if (hudElement && hudElement !== root) {
      hudElement.setAttribute('data-hidden', 'true');
      hudElement.classList.add('cf-hud-hidden');
      hudElement.style.setProperty('display', 'none', 'important');
      hudElement.style.setProperty('opacity', '0', 'important');
      hudElement.style.setProperty('visibility', 'hidden', 'important');
      hudElement.style.setProperty('pointer-events', 'none', 'important');
    }
    document.querySelectorAll('.clickflow-toast, .clickflow-ripple, [id*="clickflow-hud"], .cf-hud-card').forEach((el) => {
      el.setAttribute('data-hidden', 'true');
      el.classList.add('cf-hud-hidden');
      el.style.setProperty('display', 'none', 'important');
      el.style.setProperty('opacity', '0', 'important');
      el.style.setProperty('visibility', 'hidden', 'important');
      el.style.setProperty('pointer-events', 'none', 'important');
    });
    // Force layout flush so browser engine reflows immediately
    void (document.body && document.body.offsetHeight);
  }

  /**
   * Restores ClickFlow HUD visibility once screenshot capture has completed.
   */
  function showHudSync() {
    if (!isRecording) return;
    const root = document.getElementById('clickflow-hud-root');
    if (root) {
      root.removeAttribute('data-hidden');
      root.classList.remove('cf-hud-hidden');
      root.style.removeProperty('display');
      root.style.removeProperty('opacity');
      root.style.removeProperty('visibility');
      root.style.removeProperty('pointer-events');
    }
    if (hudElement && hudElement !== root) {
      hudElement.removeAttribute('data-hidden');
      hudElement.classList.remove('cf-hud-hidden');
      hudElement.style.removeProperty('display');
      hudElement.style.removeProperty('opacity');
      hudElement.style.removeProperty('visibility');
      hudElement.style.removeProperty('pointer-events');
    }
  }

  // Intercept and silence unhandled context invalidation exceptions
  window.addEventListener(
    'error',
    (event) => {
      if (
        event.message &&
        (event.message.includes('Extension context invalidated') ||
          event.message.includes('message channel closed') ||
          event.message.includes('Receiving end does not exist'))
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        teardownIfInvalid();
      }
    },
    true
  );

  window.addEventListener(
    'unhandledrejection',
    (event) => {
      const reason = String(event.reason || '');
      if (
        reason.includes('Extension context invalidated') ||
        reason.includes('message channel closed') ||
        reason.includes('Receiving end does not exist')
      ) {
        event.preventDefault();
        teardownIfInvalid();
      }
    },
    true
  );

  /**
   * Safe extension messaging wrapper:
   * Prevents "Extension context invalidated" & "Receiving end does not exist" errors
   */
  function safeSendMessage(message, callback) {
    if (teardownIfInvalid()) return;
    try {
      chrome.runtime.sendMessage(message, (res) => {
        try {
          if (!isExtensionValid()) {
            teardownIfInvalid();
            return;
          }
          const err = chrome.runtime.lastError;
          if (err) return;
          if (callback) callback(res);
        } catch (e) {
          teardownIfInvalid();
        }
      });
    } catch (e) {
      teardownIfInvalid();
    }
  }

  // Check if we are running inside ClickFlow Studio editor or embed page itself
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('sessionId');
  const isImport = urlParams.get('import');
  const isStudioApp =
    (window.location.pathname.startsWith('/editor') || window.location.pathname.startsWith('/embed')) &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  // Direct In-Page Bridge: on ClickFlow Studio editor with an import parameter
  if (isStudioApp) {
    if (isImport && sessionId) {
      safeSendMessage({ type: 'FETCH_SESSION', sessionId }, (session) => {
        if (session) {
          window.postMessage({ type: 'CLICKFLOW_IMPORT_SESSION', session }, '*');
        }
      });
    }
    // Never show recording HUD on ClickFlow Studio editor itself
    return;
  }

  // Prevent recording HUD from auto-reappearing if user finished or dismissed it in this tab session
  let isTabStopped = false;
  try {
    isTabStopped = sessionStorage.getItem('__clickflow_recording_stopped') === 'true';
  } catch (e) {}

  if (!isTabStopped) {
    // Initialize status on script injection only for active target tab
    safeSendMessage({ type: 'GET_STATUS' }, (res) => {
      if (res && res.isRecording) {
        isRecording = true;
        isPaused = res.isPaused || false;
        stepCount = res.stepCount || 0;
        showHud();
        safeSendMessage({
          type: 'ESTABLISH_PAGE_START',
          url: window.location.href,
          title: document.title,
          scrollY: getEffectiveScrollY()
        });
      }
    });
  }

  // Listen for messages from background worker
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
      chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
        if (!isExtensionValid()) {
          teardownIfInvalid();
          return;
        }

        if (msg.type === 'BEFORE_CAPTURE') {
          // Immediately hide recorder HUD and overlays so tab screenshot is 100% pristine and clean!
          hideHudSync();
          // Wait for GPU compositor to commit hidden state before confirming ready
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              setTimeout(() => {
                sendResponse({ ready: true });
              }, 40);
            });
          });
          return true;
        }

        if (msg.type === 'AFTER_CAPTURE') {
          // Restore recorder HUD once screenshot is captured
          showHudSync();
          sendResponse({ ready: true });
          return true;
        }

        if (msg.type === 'HUD_STATE_CHANGED') {
          isRecording = msg.state?.isRecording || false;
          isPaused = msg.state?.isPaused || false;
          if (isRecording) {
            try {
              sessionStorage.removeItem('__clickflow_recording_stopped');
            } catch (e) {}
            stepCount = msg.state.stepCount || stepCount;
            showHud();

            // Client-side Handshake: Establish Page Start (Top Hero Overview)
            safeSendMessage({
              type: 'ESTABLISH_PAGE_START',
              url: window.location.href,
              title: document.title,
              scrollY: getEffectiveScrollY()
            });
          } else {
            removeHud();
          }
        } else if (msg.type === 'STEP_RECORDED') {
          stepCount = msg.stepCount;
          updateHudStepCount();
          flashSuccessToast(msg.lastStep?.caption || 'Step Captured');
        }
        sendResponse({ received: true });
        return true;
      });
    }
  } catch (e) {}

  // Intercept clicks globally
  window.addEventListener('click', handlePageClick, true);

  let lastNavigationClickTime = 0;
  let lastHardwareScrollTime = 0;

  function handlePageClick(event) {
    if (!isRecording || isPaused) return;

    // Ignore clicks inside our own HUD widget
    if (hudElement && hudElement.contains(event.target)) {
      return;
    }

    // Mark click timestamp so programmatic smooth-scrolling caused by top bar links
    // is never confused with authentic manual user scrolling!
    lastNavigationClickTime = Date.now();

    const target = event.target;
    const clientX = event.clientX;
    const clientY = event.clientY;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const xPercent = (clientX / viewportWidth) * 100;
    const yPercent = (clientY / viewportHeight) * 100;

    const elementInfo = extractElementInfo(target);
    const suggestedCaption = generateCaption(elementInfo);

    // CRITICAL: Instantly and synchronously hide the recorder HUD and overlays
    hideHudSync();

    const scrollY = window.scrollY || 0;
    const scrollX = window.scrollX || 0;
    const pageHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body?.scrollHeight || 0,
      viewportHeight
    );
    const pageWidth = Math.max(
      document.documentElement.scrollWidth,
      document.body?.scrollWidth || 0,
      viewportWidth
    );

    lastCapturedScrollY = scrollY;
    if (scrollMilestoneTimer) clearTimeout(scrollMilestoneTimer);

    // Capture the screenshot immediately within the first animation frame
    // before any navigation or component unmounting can blank out the page!
    requestAnimationFrame(() => {
      safeSendMessage(
        {
          type: 'CAPTURE_STEP',
          payload: {
            xPercent,
            yPercent,
            clientX,
            clientY,
            viewportWidth,
            viewportHeight,
            scrollY,
            scrollX,
            pageHeight,
            pageWidth,
            url: window.location.href,
            element: elementInfo,
            suggestedCaption,
            suggestedDescription: `Click ${elementInfo.text ? '"' + elementInfo.text + '"' : 'to continue'}`
          }
        },
        () => {
          // Restore HUD visibility once capture completes
          showHudSync();
          // Spawn visual feedback ripple
          spawnClickRipple(clientX, clientY);
        }
      );
    });
  }

  // ---------------------------------------------------------------------------
  // SMART SCROLL DETECTION & AUTOMATIC SCROLL MILESTONE ANCHORING
  // Detects when user scrolls manually to read cut-off text, preserves both the
  // starting view and the scrolled view, and guarantees zero duplicate photos!
  // ---------------------------------------------------------------------------
  let lastCapturedScrollY = window.scrollY || 0;
  let scrollMilestoneTimer = null;
  let isManualScrolling = false;
  let manualScrollStartY = 0;

  function detectVisibleSectionHeading() {
    try {
      const headings = Array.from(
        document.querySelectorAll('h1, h2, h3, h4, header, section[id], [role="heading"], [aria-label]')
      );
      for (const h of headings) {
        const rect = h.getBoundingClientRect();
        // Visible in comfortable reading zone of current viewport
        if (rect.top >= -30 && rect.top <= window.innerHeight * 0.65 && rect.height > 0) {
          const text = (h.innerText || h.textContent || h.getAttribute('aria-label') || '')
            .trim()
            .replace(/\s+/g, ' ');
          if (text && text.length > 2 && text.length < 60) {
            return text;
          }
        }
      }
    } catch (e) {}
    return null;
  }

  function getStickyHeaderHeight() {
    try {
      const headers = document.querySelectorAll('header, nav, [role="banner"], [class*="header"], [class*="navbar"], [class*="nav-bar"]');
      for (let i = 0; i < headers.length; i++) {
        const el = headers[i];
        const style = window.getComputedStyle(el);
        if (style.position === 'fixed' || style.position === 'sticky') {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 2 && rect.height > 20 && rect.height < 160 && rect.width > window.innerWidth * 0.7) {
            return Math.round(rect.height);
          }
        }
      }
    } catch (e) {}
    return 0;
  }

  function getEffectiveScrollY() {
    let y = Math.max(
      window.scrollY || 0,
      window.pageYOffset || 0,
      document.documentElement?.scrollTop || 0,
      document.body?.scrollTop || 0,
      (document.scrollingElement ? document.scrollingElement.scrollTop : 0)
    );
    if (y > 0) return y;
    try {
      const scrollables = document.querySelectorAll('main, #root, #__next, [role="main"], body > div');
      for (let i = 0; i < scrollables.length; i++) {
        const el = scrollables[i];
        if (el && el.scrollTop > y) {
          y = el.scrollTop;
        }
      }
    } catch (e) {}
    return y;
  }

  function onPageNavigated() {
    lastNavigationClickTime = Date.now();
    lastCapturedScrollY = getEffectiveScrollY();
    safeSendMessage({
      type: 'PAGE_NAVIGATED',
      url: window.location.href,
      title: document.title,
      scrollY: lastCapturedScrollY
    });
  }

  // Intercept Single-Page Application (SPA) client-side routing
  try {
    const origPushState = history.pushState;
    if (origPushState) {
      history.pushState = function (...args) {
        const ret = origPushState.apply(this, args);
        setTimeout(onPageNavigated, 80);
        return ret;
      };
    }
    const origReplaceState = history.replaceState;
    if (origReplaceState) {
      history.replaceState = function (...args) {
        const ret = origReplaceState.apply(this, args);
        setTimeout(onPageNavigated, 80);
        return ret;
      };
    }
    window.addEventListener('popstate', () => setTimeout(onPageNavigated, 80));
    window.addEventListener('hashchange', () => setTimeout(onPageNavigated, 80));
  } catch (e) {}

  function onScrollOrWheelActivity(e) {
    if (!isRecording || isPaused) return;

    // 1. If physical hardware gesture (wheel, touchmove, or scroll keys), mark hardware timestamp
    if (e && (e.type === 'wheel' || e.type === 'touchmove' || e.type === 'keydown')) {
      lastHardwareScrollTime = Date.now();
    }

    // 2. Ignore programmatic scrolling triggered by clicking top bar / navbar links to go to another section/page
    // When a user clicks top bar, the redirection scroll is handled by the click scene transition!
    const timeSinceClick = Date.now() - lastNavigationClickTime;
    if (timeSinceClick < 1800) {
      return;
    }

    // 3. Only capture authentic manual scrolling (user physically scrolling trackpad/mousewheel to read cut-off text)
    const timeSinceHardware = Date.now() - lastHardwareScrollTime;
    if (timeSinceHardware > 1000) {
      return;
    }

    // 4. At the very FIRST physical scroll event, record authentic starting position
    if (!isManualScrolling) {
      isManualScrolling = true;
      manualScrollStartY = getEffectiveScrollY();
    }

    if (scrollMilestoneTimer) clearTimeout(scrollMilestoneTimer);

    scrollMilestoneTimer = setTimeout(() => {
      isManualScrolling = false;
      // Re-verify user did not click a top bar link during settle duration
      if (Date.now() - lastNavigationClickTime < 1800) return;

      const currentScrollY = getEffectiveScrollY();
      const scrollDiff = Math.abs(currentScrollY - manualScrollStartY);

      if (currentScrollY < 30) {
        safeSendMessage({ type: 'UPDATE_PAGE_BASELINE', url: window.location.href, scrollY: currentScrollY });
      }

      // Automatically capture manual scroll when user scrolled even slightly (>= 15px) to read cut-off text!
      if (scrollDiff >= 15) {
        const sectionName = detectVisibleSectionHeading();
        const stickyH = getStickyHeaderHeight();
        const caption = sectionName
          ? `Scroll to ${sectionName}`
          : (currentScrollY > manualScrollStartY ? 'Scroll down to explore' : 'Scroll up to view section');

        // Instantly and synchronously hide the recorder HUD so it is NEVER in the screenshot
        hideHudSync();

        requestAnimationFrame(() => {
          safeSendMessage(
            {
              type: 'CAPTURE_SCROLL_STEP',
              payload: {
                scrollY: currentScrollY,
                prevScrollY: manualScrollStartY,
                deltaScroll: currentScrollY - manualScrollStartY,
                stickyHeaderHeight: stickyH,
                viewportWidth: window.innerWidth,
                viewportHeight: window.innerHeight,
                pageHeight: Math.max(
                  document.documentElement.scrollHeight,
                  document.body?.scrollHeight || 0,
                  window.innerHeight
                ),
                suggestedCaption: caption,
                sectionName: sectionName,
                url: window.location.href
              }
            },
            () => {
              showHudSync();
            }
          );
        });
      }
      lastCapturedScrollY = currentScrollY;
    }, 320);
  }

  // Universal capture-phase listeners guarantee detection on all pages and containers
  window.addEventListener('scroll', onScrollOrWheelActivity, true);
  document.addEventListener('scroll', onScrollOrWheelActivity, true);
  window.addEventListener('wheel', onScrollOrWheelActivity, { capture: true, passive: true });
  window.addEventListener('touchmove', onScrollOrWheelActivity, { capture: true, passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space'].includes(e.code)) {
      setTimeout(onScrollOrWheelActivity, 250);
    }
  }, true);

  function isElementInFixedHeader(el) {
    let curr = el;
    while (curr && curr !== document.body && curr !== document.documentElement) {
      try {
        const style = window.getComputedStyle(curr);
        if (style.position === 'fixed' || style.position === 'sticky') {
          const rect = curr.getBoundingClientRect();
          if (rect.top <= 100) return true;
        }
      } catch (e) {}
      curr = curr.parentElement;
    }
    return false;
  }

  function extractElementInfo(el) {
    if (!el) return { tagName: 'DIV' };
    const rect = el.getBoundingClientRect();
    const text = (
      el.innerText ||
      el.textContent ||
      el.value ||
      el.placeholder ||
      el.getAttribute('aria-label') ||
      el.getAttribute('title') ||
      ''
    )
      .trim()
      .slice(0, 40);

    return {
      tagName: el.tagName,
      id: el.id || null,
      className: typeof el.className === 'string' ? el.className.split(' ').slice(0, 3).join(' ') : '',
      text: text,
      placeholder: el.placeholder || null,
      type: el.type || null,
      href: el.href || null,
      rect: {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height
      }
    };
  }

  function generateCaption(info) {
    const tag = (info.tagName || '').toLowerCase();
    const text = info.text ? `"${info.text}"` : '';

    if (tag === 'button' || info.type === 'button' || info.type === 'submit') {
      return text ? `Click ${text}` : 'Click the button';
    }
    if (tag === 'a') {
      return text ? `Click link ${text}` : 'Navigate to next page';
    }
    if (tag === 'input') {
      if (info.placeholder) return `Click into "${info.placeholder}"`;
      return `Enter information in input`;
    }
    if (tag === 'select') {
      return 'Select option from dropdown';
    }
    return text ? `Click ${text}` : 'Click here to proceed';
  }

  function spawnClickRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.className = 'clickflow-ripple';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    document.body.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 700);
  }

  function flashSuccessToast(text) {
    const toast = document.createElement('div');
    toast.className = 'clickflow-toast';
    toast.innerHTML = `<span class="cf-toast-dot"></span><span>Captured: ${text}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('cf-toast-fade');
      setTimeout(() => toast.remove(), 300);
    }, 1200);
  }

  function showHud() {
    if (hudElement && document.body && document.body.contains(hudElement)) {
      hudElement.style.visibility = 'visible';
      return;
    }
    const existing = document.getElementById('clickflow-hud-root');
    if (existing) existing.remove();

    hudElement = document.createElement('div');
    hudElement.id = 'clickflow-hud-root';
    hudElement.innerHTML = `
      <div class="cf-hud-card">
        <div class="cf-hud-drag-handle">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
        </div>
        <div class="cf-hud-indicator">
          <span class="cf-recording-dot ${isPaused ? 'cf-paused' : ''}"></span>
          <span class="cf-timer" id="cf-timer-display">00:00</span>
        </div>
        <div class="cf-hud-divider"></div>
        <div class="cf-step-counter" id="cf-step-display">
          <span class="cf-step-badge">${stepCount}</span>
          <span class="cf-step-label">steps</span>
        </div>
        <div class="cf-hud-divider"></div>
        <div class="cf-hud-actions">
          <button class="cf-btn cf-btn-icon" id="cf-btn-pause" title="${isPaused ? 'Resume Recording' : 'Pause Recording'}">
            ${
              isPaused
                ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`
                : `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
            }
          </button>
          <button class="cf-btn cf-btn-secondary" id="cf-btn-anchor" title="Capture current scroll view as a glide showcase step">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
            <span>+ Scroll</span>
          </button>
          <button class="cf-btn cf-btn-primary" id="cf-btn-finish">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Done & Edit
          </button>
          <button class="cf-btn cf-btn-danger" id="cf-btn-discard" title="Discard Recording">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    `;

    const mount = () => {
      if (document.body) {
        document.body.appendChild(hudElement);
        attachHudListeners();
        startTimer();
      } else {
        setTimeout(mount, 50);
      }
    };
    mount();
  }

  function attachHudListeners() {
    const pauseBtn = hudElement.querySelector('#cf-btn-pause');
    const anchorBtn = hudElement.querySelector('#cf-btn-anchor');
    const finishBtn = hudElement.querySelector('#cf-btn-finish');
    const discardBtn = hudElement.querySelector('#cf-btn-discard');

    pauseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isPaused) {
        safeSendMessage({ type: 'RESUME_RECORDING' }, () => {
          isPaused = false;
          updatePauseBtnIcon(pauseBtn);
        });
      } else {
        safeSendMessage({ type: 'PAUSE_RECORDING' }, () => {
          isPaused = true;
          updatePauseBtnIcon(pauseBtn);
        });
      }
    });

    anchorBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      captureCurrentScrollAnchor();
    });

    finishBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      finishBtn.innerHTML = `<span>Opening Studio...</span>`;
      finishBtn.disabled = true;

      // Mark this tab as finished so refreshing won't resurrect the recording HUD
      try {
        sessionStorage.setItem('__clickflow_recording_stopped', 'true');
      } catch (err) {}

      // Synchronously and completely hide HUD and overlays
      hideHudSync();

      const payload = {
        pageTitle: document.title || 'Completed Walkthrough',
        url: window.location.href,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        scrollY: window.scrollY || 0
      };

      // Request background to finish recording cleanly without injecting fake clicks
      safeSendMessage({ type: 'FINISH_RECORDING', payload }, (res) => {
        removeHud();
        if (res && res.editorUrl) {
          console.log('Recording finished, editor opening at:', res.editorUrl);
        }
      });
    });

    discardBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm('Discard this recording and all captured steps?')) {
        try {
          sessionStorage.setItem('__clickflow_recording_stopped', 'true');
        } catch (err) {}
        // Immediately remove HUD from page
        removeHud();
        isRecording = false;
        safeSendMessage({ type: 'DISCARD_RECORDING' });
      }
    });
  }

  function captureCurrentScrollAnchor() {
    if (!isRecording || isPaused) return;
    hideHudSync();
    const currentScrollY = getEffectiveScrollY();
    const sectionName = detectVisibleSectionHeading();
    const stickyH = getStickyHeaderHeight();
    const caption = sectionName
      ? `Scroll to ${sectionName}`
      : (currentScrollY > 0 ? 'Scroll down to explore' : 'Page Overview');

    requestAnimationFrame(() => {
      safeSendMessage(
        {
          type: 'CAPTURE_SCROLL_STEP',
          payload: {
            scrollY: currentScrollY,
            prevScrollY: manualScrollStartY,
            deltaScroll: Math.max(30, currentScrollY - manualScrollStartY),
            stickyHeaderHeight: stickyH,
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            pageHeight: Math.max(
              document.documentElement.scrollHeight,
              document.body?.scrollHeight || 0,
              window.innerHeight
            ),
            suggestedCaption: caption,
            sectionName: sectionName,
            url: window.location.href
          }
        },
        () => {
          showHudSync();
          flashSuccessToast(caption);
        }
      );
    });
  }

  function updatePauseBtnIcon(btn) {
    if (isPaused) {
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
      btn.title = 'Resume Recording';
      document.querySelector('.cf-recording-dot')?.classList.add('cf-paused');
    } else {
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
      btn.title = 'Pause Recording';
      document.querySelector('.cf-recording-dot')?.classList.remove('cf-paused');
    }
  }

  function updateHudStepCount() {
    const badge = document.querySelector('#cf-step-display .cf-step-badge');
    if (badge) {
      badge.textContent = stepCount;
      badge.classList.add('cf-pulse-once');
      setTimeout(() => badge.classList.remove('cf-pulse-once'), 300);
    }
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    startTime = Date.now();
    timerInterval = setInterval(() => {
      if (isPaused) return;
      if (!isExtensionValid()) {
        teardownIfInvalid();
        return;
      }
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const minutes = String(Math.floor(elapsed / 60)).padStart(2, '0');
      const seconds = String(elapsed % 60).padStart(2, '0');
      const display = document.getElementById('cf-timer-display');
      if (display) {
        display.textContent = `${minutes}:${seconds}`;
      }
    }, 1000);
  }

  function removeHud() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    hudElement?.remove();
    document.getElementById('clickflow-hud-root')?.remove();
    hudElement = null;
    isRecording = false;
  }
})();
