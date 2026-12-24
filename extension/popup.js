/**
 * ClickFlow - Extension Popup Script (Safe IPC & Bulletproof Activation)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const idleView = document.getElementById('idleView');
  const recordingView = document.getElementById('recordingView');
  const statusBadge = document.getElementById('statusBadge');
  const recStepCount = document.getElementById('recStepCount');
  const demoTitleInput = document.getElementById('demoTitle');
  const btnStartRecord = document.getElementById('btnStartRecord');
  const btnFinishRecord = document.getElementById('btnFinishRecord');
  const errorBanner = document.getElementById('errorBanner');

  function showError(msg) {
    if (errorBanner) {
      errorBanner.textContent = msg;
      errorBanner.style.display = 'block';
    }
    if (btnStartRecord) {
      btnStartRecord.disabled = false;
      btnStartRecord.textContent = 'Start Recording';
    }
  }

  // Get current active tab safely in popup window context
  let currentTab = null;
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTab = tabs[0] || null;
  } catch (e) {
    try {
      const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      currentTab = tabs[0] || null;
    } catch (err) {}
  }

  // Query background status
  try {
    chrome.runtime.sendMessage({ type: 'GET_STATUS', tabId: currentTab?.id }, (res) => {
      if (chrome.runtime.lastError) return;
      updateUI(res);
    });
  } catch (e) {}

  function updateUI(res) {
    if (res && res.isRecording) {
      if (idleView) idleView.style.display = 'none';
      if (recordingView) recordingView.style.display = 'block';
      if (statusBadge) {
        statusBadge.textContent = 'Recording';
        statusBadge.classList.add('recording');
      }
      if (recStepCount) recStepCount.textContent = res.stepCount || 0;
    } else {
      if (idleView) idleView.style.display = 'block';
      if (recordingView) recordingView.style.display = 'none';
      if (statusBadge) {
        statusBadge.textContent = 'Ready';
        statusBadge.classList.remove('recording');
      }
    }
  }

  btnStartRecord?.addEventListener('click', async () => {
    if (errorBanner) errorBanner.style.display = 'none';
    const title = demoTitleInput?.value.trim() || 'Interactive Product Tour';
    btnStartRecord.disabled = true;
    btnStartRecord.textContent = 'Starting...';

    // Safety timeout: Never let the button stay stuck on "Starting..."
    const safetyTimeout = setTimeout(() => {
      showError('Please reload ClickFlow in chrome://extensions (click the ⟳ icon), then try again.');
    }, 2500);

    // Refresh active tab reference
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs && tabs[0]) currentTab = tabs[0];
    } catch (e) {
      try {
        const tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
        if (tabs && tabs[0]) currentTab = tabs[0];
      } catch (err) {}
    }

    if (!currentTab || !currentTab.id) {
      clearTimeout(safetyTimeout);
      showError('No active browser tab found. Please click onto a webpage first.');
      return;
    }

    if (
      currentTab.url &&
      (currentTab.url.startsWith('chrome://') ||
        currentTab.url.startsWith('chrome-extension://') ||
        currentTab.url.startsWith('edge://') ||
        currentTab.url.startsWith('about:'))
    ) {
      clearTimeout(safetyTimeout);
      showError('Cannot record browser internal pages. Please open a website first.');
      return;
    }

    try {
      chrome.runtime.sendMessage(
        {
          type: 'START_RECORDING',
          title,
          tabId: currentTab.id,
          tabUrl: currentTab.url,
          tabTitle: currentTab.title
        },
        (res) => {
          clearTimeout(safetyTimeout);
          const lastErr = chrome.runtime.lastError;
          if (lastErr) {
            showError('Please reload ClickFlow in chrome://extensions (click the ⟳ reload icon), then try again.');
            return;
          }

          if (res && res.success) {
            window.close();
          } else if (res && res.error) {
            showError(res.error);
          } else {
            // Success fallback: close popup so HUD is visible on page
            window.close();
          }
        }
      );
    } catch (err) {
      clearTimeout(safetyTimeout);
      showError(err.message || 'Failed to send message to extension background.');
    }
  });

  btnFinishRecord?.addEventListener('click', () => {
    btnFinishRecord.disabled = true;
    btnFinishRecord.textContent = 'Finishing...';
    try {
      chrome.runtime.sendMessage({ type: 'FINISH_RECORDING' }, () => {
        window.close();
      });
    } catch (e) {
      window.close();
    }
  });
});
