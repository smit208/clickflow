'use client';

import React, { useState } from 'react';
import {
  FolderOpen,
  CheckCircle2,
  Copy,
  ExternalLink,
  X,
  Play,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { StorageService } from '@/lib/storage';
import { stripeScreen1, stripeScreen2, stripeScreen3 } from '@/lib/sampleScreens';
import { DemoProject } from '@/types/demo';

interface ExtensionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportDemo: (project: DemoProject) => void;
}

export const ExtensionModal: React.FC<ExtensionModalProps> = ({
  isOpen,
  onClose,
  onImportDemo
}) => {
  const [copiedPath, setCopiedPath] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  if (!isOpen) return null;

  const extensionFolderPath = `c:\\Users\\smitv\\Downloads\\Interactive Product Demo and Launch Video Tool\\extension`;

  const copyPath = () => {
    navigator.clipboard.writeText(extensionFolderPath);
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const handleSimulateRecording = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const simulatedProject = StorageService.importFromRecorderSession({
        id: 'sim_' + Date.now(),
        title: 'Live Extension Captured Session',
        steps: [
          {
            id: 'sim_step_1',
            screenshot: stripeScreen1,
            xPercent: 90.0,
            yPercent: 12.8,
            caption: 'Click "+ Create Subscription"',
            description: 'Captured via ClickFlow Extension at 1920x1080 resolution.',
            zoomScale: 2.2,
            durationMs: 3400
          },
          {
            id: 'sim_step_2',
            screenshot: stripeScreen2,
            xPercent: 62.0,
            yPercent: 79.2,
            caption: 'Click "Confirm & Activate Plan"',
            description: 'Selected customer and confirmed recurring payment.',
            zoomScale: 2.1,
            durationMs: 3600
          },
          {
            id: 'sim_step_3',
            screenshot: stripeScreen3,
            xPercent: 30.8,
            yPercent: 66.5,
            caption: 'Click "Launch Customer Portal"',
            description: 'Final invoice and webhook verification step.',
            zoomScale: 2.0,
            durationMs: 3200
          }
        ]
      });

      setIsSimulating(false);
      onImportDemo(simulatedProject);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm select-none">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <circle cx="12" cy="12" r="4"/>
                <line x1="21.17" y1="8" x2="12" y2="8"/>
                <line x1="3.95" y1="6.06" x2="8.54" y2="14"/>
                <line x1="10.88" y1="21.94" x2="15.46" y2="14"/>
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">ClickFlow Chrome Recorder</h3>
              <p className="text-xs text-slate-400">Record your web app clicks & generate demos automatically</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-5">
          {/* 3 Step Installation Guide */}
          <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              30-Second Setup in Google Chrome / Brave / Edge
            </h4>

            <div className="flex flex-col gap-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <p className="font-semibold text-white">Open Extensions Manager</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Navigate to <code className="text-indigo-400 font-mono">chrome://extensions</code> in your browser URL bar.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <p className="font-semibold text-white">Turn On Developer Mode</p>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Toggle the switch labeled <strong>&ldquo;Developer mode&rdquo;</strong> in the top-right corner.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[11px] flex-shrink-0 mt-0.5">
                  3
                </span>
                <div className="w-full">
                  <p className="font-semibold text-white">Click &ldquo;Load unpacked&rdquo; and Select Folder</p>
                  <p className="text-slate-400 text-[11px] mt-0.5 mb-2">
                    Select the ready-to-load extension folder from this project:
                  </p>

                  <div className="flex items-center gap-1.5 w-full">
                    <input
                      type="text"
                      readOnly
                      value={extensionFolderPath}
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-300 font-mono outline-none"
                    />
                    <button
                      onClick={copyPath}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold flex items-center gap-1 flex-shrink-0 transition"
                    >
                      {copiedPath ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedPath ? 'Copied' : 'Copy Path'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Instant Simulation Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/30 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Want to test recorder import right now?
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Simulate an active extension recording and load it directly into the Studio.
              </p>
            </div>

            <button
              onClick={handleSimulateRecording}
              disabled={isSimulating}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5 flex-shrink-0"
            >
              {isSimulating ? (
                <span>Importing...</span>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  <span>Test Import</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-4 border-t border-slate-800 bg-slate-950/60">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition"
          >
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
