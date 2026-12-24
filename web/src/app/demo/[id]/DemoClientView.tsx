'use client';

import React, { useEffect, useState } from 'react';
import { StorageService, SAMPLE_PROJECTS } from '@/lib/storage';
import { DemoProject } from '@/types/demo';
import { InteractivePlayer } from '@/components/player/InteractivePlayer';
import { Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function DemoClientView({ id }: { id: string }) {
  const [project, setProject] = useState<DemoProject | null>(null);

  useEffect(() => {
    const found =
      StorageService.getProjectById(id) ||
      SAMPLE_PROJECTS.find((p) => p.id === id) ||
      SAMPLE_PROJECTS[0];
    setProject(found);
  }, [id]);

  if (!project) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <main className="w-screen h-screen bg-slate-950 flex flex-col justify-between overflow-hidden">
      {/* Top Banner */}
      <header className="h-14 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Open Studio</span>
          </Link>
          <div className="w-px h-4 bg-slate-800" />
          <h1 className="text-xs font-bold text-white truncate max-w-sm">
            {project.title}
          </h1>
        </div>

        <Link
          href="/"
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold hover:bg-indigo-600/20 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Create an Interactive Demo with ClickFlow</span>
        </Link>
      </header>

      {/* Main Interactive Player Area */}
      <div className="flex-1 w-full flex items-center justify-center p-4 overflow-hidden">
        <InteractivePlayer project={project} />
      </div>

      {/* Footer watermark */}
      <footer className="h-9 border-t border-slate-900 bg-slate-950 px-6 flex items-center justify-between text-[11px] text-slate-500">
        <span>Click the highlighted areas to test drive this application.</span>
        <span>⚡ Powered by ClickFlow</span>
      </footer>
    </main>
  );
}
