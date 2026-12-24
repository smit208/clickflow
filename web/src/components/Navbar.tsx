'use client';

import React, { useState } from 'react';
import {
  Play,
  Video,
  Edit3,
  BarChart2,
  Share2,
  Download,
  Palette,
  Plus,
  ChevronDown,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { DemoProject, ViewMode } from '@/types/demo';
import { StorageService } from '@/lib/storage';

interface NavbarProps {
  project: DemoProject;
  activeMode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  onProjectChange: (proj: DemoProject) => void;
  onOpenBrandSettings: () => void;
  onOpenShareModal: () => void;
  onOpenVideoExport: () => void;
  onOpenExtensionGuide: () => void;
  onOpenAddStep: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  project,
  activeMode,
  onModeChange,
  onProjectChange,
  onOpenBrandSettings,
  onOpenShareModal,
  onOpenVideoExport,
  onOpenExtensionGuide,
  onOpenAddStep
}) => {
  const [allProjects, setAllProjects] = useState<DemoProject[]>(() => StorageService.getProjects());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(project.title);

  const handleSelectProject = (id: string) => {
    const found = StorageService.getProjectById(id);
    if (found) {
      StorageService.setActiveProjectId(id);
      onProjectChange(found);
      setTitleInput(found.title);
    }
    setIsDropdownOpen(false);
  };

  const handleCreateNew = () => {
    const newProj = StorageService.createNewProject('My New Product Walkthrough');
    setAllProjects(StorageService.getProjects());
    onProjectChange(newProj);
    setTitleInput(newProj.title);
    setIsDropdownOpen(false);
  };

  const handleSaveTitle = () => {
    setIsEditingTitle(false);
    const updated = { ...project, title: titleInput.trim() || 'Untitled Demo' };
    StorageService.saveProject(updated);
    onProjectChange(updated);
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-4 flex items-center justify-between sticky top-0 z-40 select-none">
      {/* Left: Brand & Project Selector */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white tracking-tight text-sm">ClickFlow</span>
              <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Interactive Demos & Launch Video</p>
          </div>
        </div>

        {/* Project Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-medium transition"
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: project.brandColor }} />
            <span className="max-w-[170px] truncate">{project.title}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {isDropdownOpen && (
            <div className="absolute left-0 mt-2 w-72 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl py-2 z-50">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Your Demos
              </div>
              <div className="max-h-60 overflow-y-auto">
                {allProjects.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelectProject(p.id)}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-800/70 transition ${
                      p.id === project.id ? 'text-indigo-400 font-semibold bg-indigo-500/10' : 'text-slate-300'
                    }`}
                  >
                    <span className="truncate">{p.title}</span>
                    <span className="text-[10px] text-slate-500">{p.steps.length} steps</span>
                  </button>
                ))}
              </div>
              <div className="border-t border-slate-800 mt-2 pt-2 px-2">
                <button
                  onClick={handleCreateNew}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create New Demo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Inline Title Editor */}
        {isEditingTitle ? (
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
            autoFocus
            className="text-xs px-2 py-1 bg-slate-800 text-white border border-indigo-500 rounded outline-none w-48"
          />
        ) : (
          <button
            onClick={() => setIsEditingTitle(true)}
            className="text-slate-400 hover:text-slate-200 transition p-1"
            title="Rename Demo"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Center: Mode Switcher Tabs */}
      <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
        <button
          onClick={() => onModeChange('editor')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeMode === 'editor'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          Editor
        </button>

        <button
          onClick={() => onModeChange('interactive_player')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeMode === 'interactive_player'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          Test Drive
        </button>

        <button
          onClick={() => onModeChange('video_preview')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeMode === 'video_preview'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          Launch Video
        </button>

        <button
          onClick={() => onModeChange('analytics')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeMode === 'analytics'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          Analytics
        </button>
      </div>

      {/* Right: Actions & Integrations */}
      <div className="flex items-center gap-2">
        {/* Brand Theme Settings */}
        <button
          onClick={onOpenBrandSettings}
          className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
          title="Brand Colors, Watermark & CTA Settings"
        >
          <Palette className="w-4 h-4" />
        </button>

        {/* Chrome Extension Guide */}
        <button
          onClick={onOpenExtensionGuide}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-xs font-medium transition"
        >
          <svg className="w-3.5 h-3.5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="4"/>
            <line x1="21.17" y1="8" x2="12" y2="8"/>
            <line x1="3.95" y1="6.06" x2="8.54" y2="14"/>
            <line x1="10.88" y1="21.94" x2="15.46" y2="14"/>
          </svg>
          <span>Chrome Recorder</span>
        </button>

        {/* Share & Embed */}
        <button
          onClick={onOpenShareModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition border border-slate-700"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share & Embed</span>
        </button>

        {/* Export Video (MP4) */}
        <button
          onClick={onOpenVideoExport}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Video (MP4)</span>
        </button>
      </div>
    </header>
  );
};
