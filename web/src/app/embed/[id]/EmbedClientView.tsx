'use client';

import React, { useEffect, useState } from 'react';
import { StorageService, SAMPLE_PROJECTS } from '@/lib/storage';
import { DemoProject } from '@/types/demo';
import { InteractivePlayer } from '@/components/player/InteractivePlayer';

export default function EmbedClientView({ id }: { id: string }) {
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
      <div className="w-full h-full min-h-[400px] bg-slate-950 flex items-center justify-center text-slate-400">
        <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden p-0 m-0">
      <InteractivePlayer project={project} isEmbedded={true} />
    </div>
  );
}
