'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DemoProject, DemoStep, ViewMode } from '@/types/demo';
import { StorageService, SAMPLE_PROJECTS } from '@/lib/storage';
import { Navbar } from '@/components/Navbar';
import { SlideReel } from '@/components/editor/SlideReel';
import { CanvasStage } from '@/components/editor/CanvasStage';
import { StepPropertiesPanel } from '@/components/editor/StepPropertiesPanel';
import { AddStepModal } from '@/components/editor/AddStepModal';
import { BrandSettingsModal } from '@/components/editor/BrandSettingsModal';
import { InteractivePlayer } from '@/components/player/InteractivePlayer';
import { VideoPreviewModal } from '@/components/video/VideoPreviewModal';
import { ShareEmbedModal } from '@/components/embed/ShareEmbedModal';
import { AnalyticsView } from '@/components/analytics/AnalyticsView';
import { ExtensionModal } from '@/components/extension/ExtensionModal';
import { sound } from '@/lib/sound';

function StudioContent() {
  const searchParams = useSearchParams();
  const [project, setProject] = useState<DemoProject>(() => {
    const activeId = StorageService.getActiveProjectId();
    return StorageService.getProjectById(activeId) || SAMPLE_PROJECTS[0];
  });

  const [activeMode, setActiveMode] = useState<ViewMode>('editor');
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  // Modals
  const [isAddStepOpen, setIsAddStepOpen] = useState(false);
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);

  // Stage Viewport Interaction States
  const [isRedactionMode, setIsRedactionMode] = useState(false);
  const [showTooltipPreview, setShowTooltipPreview] = useState(true);
  const [ghostMode, setGhostMode] = useState(false);

  // Check URL params for extension import
  useEffect(() => {
    const importParam = searchParams.get('import');
    const sessionId = searchParams.get('sessionId');

    if (importParam && sessionId) {
      let isCancelled = false;
      let attempts = 0;
      const loadRecording = () => {
        if (isCancelled) return;
        fetch(`/api/recordings?id=${sessionId}`)
          .then((res) => res.json())
          .then((data) => {
            if (isCancelled) return;
            if (data && data.recording) {
              const imported = StorageService.importFromRecorderSession(data.recording);
              setProject(imported);
              setActiveStepIndex(0);
            } else if (attempts < 6) {
              attempts++;
              setTimeout(loadRecording, 450);
            }
          })
          .catch(() => {
            if (attempts < 6 && !isCancelled) {
              attempts++;
              setTimeout(loadRecording, 450);
            }
          });
      };
      loadRecording();
    }

    // Direct extension postMessage listener
    const handleExtensionMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'CLICKFLOW_IMPORT_SESSION' && event.data.session) {
        const imported = StorageService.importFromRecorderSession(event.data.session);
        setProject(imported);
        setActiveStepIndex(0);
      }
    };

    window.addEventListener('message', handleExtensionMessage);
    return () => window.removeEventListener('message', handleExtensionMessage);
  }, [searchParams]);

  // Ensure active step index is within bounds
  useEffect(() => {
    if (activeStepIndex >= project.steps.length) {
      setActiveStepIndex(Math.max(0, project.steps.length - 1));
    }
  }, [project.steps.length, activeStepIndex]);

  // Step Update Handler
  const handleUpdateStep = (updatedFields: Partial<DemoStep>) => {
    const updatedSteps = [...project.steps];
    updatedSteps[activeStepIndex] = {
      ...updatedSteps[activeStepIndex],
      ...updatedFields
    };

    const updatedProject = {
      ...project,
      steps: updatedSteps
    };

    setProject(updatedProject);
    StorageService.saveProject(updatedProject);
  };

  // Add Step Handler
  const handleAddStep = (newStepData: Partial<DemoStep>) => {
    const newStep: DemoStep = {
      id: 'step_' + Date.now(),
      index: project.steps.length,
      screenshot: newStepData.screenshot || project.steps[0].screenshot,
      caption: newStepData.caption || `Step ${project.steps.length + 1}`,
      description: newStepData.description || 'Click to continue with this action.',
      hotspot: newStepData.hotspot || {
        xPercent: 50,
        yPercent: 50,
        radius: 28,
        style: 'beacon'
      },
      tooltipPosition: newStepData.tooltipPosition || 'auto',
      zoomScale: newStepData.zoomScale || 2.1,
      durationSec: newStepData.durationSec || 3.5,
      redactions: [],
      voiceoverText: newStepData.caption || ''
    };

    const updatedProject = {
      ...project,
      steps: [...project.steps, newStep]
    };

    setProject(updatedProject);
    StorageService.saveProject(updatedProject);
    setActiveStepIndex(updatedProject.steps.length - 1);
  };

  // Delete Step
  const handleDeleteStep = (index: number) => {
    if (project.steps.length <= 1) return;
    const updatedSteps = project.steps.filter((_, idx) => idx !== index).map((s, i) => ({
      ...s,
      index: i
    }));

    const updatedProject = {
      ...project,
      steps: updatedSteps
    };

    setProject(updatedProject);
    StorageService.saveProject(updatedProject);
    setActiveStepIndex(Math.max(0, index - 1));
  };

  // Duplicate Step
  const handleDuplicateStep = (index: number) => {
    const toClone = project.steps[index];
    const cloned: DemoStep = {
      ...toClone,
      id: 'step_' + Date.now(),
      index: index + 1,
      caption: `${toClone.caption} (Copy)`
    };

    const updatedSteps = [...project.steps];
    updatedSteps.splice(index + 1, 0, cloned);
    const reindexed = updatedSteps.map((s, i) => ({ ...s, index: i }));

    const updatedProject = {
      ...project,
      steps: reindexed
    };

    setProject(updatedProject);
    StorageService.saveProject(updatedProject);
    setActiveStepIndex(index + 1);
  };

  // Move Step (Reorder)
  const handleMoveStep = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= project.steps.length) return;
    const reordered = [...project.steps];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    const reindexed = reordered.map((s, i) => ({ ...s, index: i }));

    const updatedProject = {
      ...project,
      steps: reindexed
    };

    setProject(updatedProject);
    StorageService.saveProject(updatedProject);
    setActiveStepIndex(toIndex);
  };

  // Project Settings Update
  const handleUpdateProject = (updatedFields: Partial<DemoProject>) => {
    const updated = {
      ...project,
      ...updatedFields
    };
    setProject(updated);
    StorageService.saveProject(updated);
  };

  // Add Final Outro / Destination Step
  const handleAddOutroStep = () => {
    const lastStep = project.steps[project.steps.length - 1];
    const newStep: DemoStep = {
      id: 'step_outro_' + Date.now(),
      index: project.steps.length,
      screenshot: lastStep?.screenshot || '',
      caption: 'Tour Complete & Final Destination',
      description: 'You have explored all features. Ready to take action!',
      hotspot: {
        xPercent: 50,
        yPercent: 50,
        radius: 28,
        style: 'glow'
      },
      tooltipPosition: 'bottom',
      zoomScale: 1.0,
      durationSec: 3.5,
      redactions: [],
      voiceoverText: 'Congratulations! You have completed the full walkthrough.',
      isOutroStep: true
    };
    const updated = {
      ...project,
      steps: [...project.steps, newStep]
    };
    setProject(updated);
    StorageService.saveProject(updated);
    setActiveStepIndex(project.steps.length);
    sound.playSuccessFanfare();
  };

  const activeStep = project.steps[activeStepIndex] || project.steps[0];

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 overflow-hidden text-slate-100">
      {/* Top Navbar */}
      <Navbar
        project={project}
        activeMode={activeMode}
        onModeChange={setActiveMode}
        onProjectChange={(p) => {
          setProject(p);
          setActiveStepIndex(0);
        }}
        onOpenBrandSettings={() => setIsBrandModalOpen(true)}
        onOpenShareModal={() => setIsShareModalOpen(true)}
        onOpenVideoExport={() => setIsVideoModalOpen(true)}
        onOpenExtensionGuide={() => setIsExtensionModalOpen(true)}
        onOpenAddStep={() => setIsAddStepOpen(true)}
      />

      {/* Main View Body */}
      <div className="flex-1 w-full flex overflow-hidden">
        {/* MODE 1: Interactive Slide Canvas Editor */}
        {activeMode === 'editor' && (
          <div className="flex-1 w-full flex flex-col overflow-hidden">
            <div className="flex-1 w-full flex overflow-hidden">
              {/* Center Canvas Viewport */}
              <CanvasStage
                step={activeStep}
                brandColor={project.brandColor}
                onUpdateStep={handleUpdateStep}
                isRedactionMode={isRedactionMode}
                setIsRedactionMode={setIsRedactionMode}
                showTooltipPreview={showTooltipPreview}
                setShowTooltipPreview={setShowTooltipPreview}
                ghostMode={ghostMode}
                setGhostMode={setGhostMode}
              />

              {/* Right Properties Panel */}
              <StepPropertiesPanel
                step={activeStep}
                totalSteps={project.steps.length}
                brandColor={project.brandColor}
                onUpdateStep={handleUpdateStep}
                isRedactionMode={isRedactionMode}
                setIsRedactionMode={setIsRedactionMode}
                showTooltipPreview={showTooltipPreview}
                setShowTooltipPreview={setShowTooltipPreview}
                ghostMode={ghostMode}
                setGhostMode={setGhostMode}
              />
            </div>

            {/* Bottom Slide Filmstrip Reel */}
            <SlideReel
              steps={project.steps}
              activeStepIndex={activeStepIndex}
              onSelectStep={setActiveStepIndex}
              onAddStep={() => setIsAddStepOpen(true)}
              onAddOutroStep={handleAddOutroStep}
              onDeleteStep={handleDeleteStep}
              onDuplicateStep={handleDuplicateStep}
              onMoveStep={handleMoveStep}
            />
          </div>
        )}

        {/* MODE 2: Interactive Demo Test Drive (Live Visitor Preview) */}
        {activeMode === 'interactive_player' && (
          <div className="flex-1 w-full flex items-center justify-center p-6 bg-slate-950">
            <InteractivePlayer project={project} />
          </div>
        )}

        {/* MODE 3: Cinematic Launch Video Studio */}
        {activeMode === 'video_preview' && (
          <VideoPreviewModal
            project={project}
            isOpen={true}
            isStandaloneTab={true}
            onUpdateProject={handleUpdateProject}
          />
        )}

        {/* MODE 4: Analytics Funnel */}
        {activeMode === 'analytics' && <AnalyticsView project={project} />}
      </div>

      {/* Modals */}
      <AddStepModal
        isOpen={isAddStepOpen}
        onClose={() => setIsAddStepOpen(false)}
        onAddStep={handleAddStep}
        currentStepCount={project.steps.length}
      />

      <BrandSettingsModal
        isOpen={isBrandModalOpen}
        project={project}
        onClose={() => setIsBrandModalOpen(false)}
        onSave={handleUpdateProject}
      />

      <ShareEmbedModal
        isOpen={isShareModalOpen}
        project={project}
        onClose={() => setIsShareModalOpen(false)}
      />

      <ExtensionModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        onImportDemo={(imported) => {
          setProject(imported);
          setActiveStepIndex(0);
        }}
      />

      {/* Standalone Video Modal triggered from Navbar Export Button */}
      {isVideoModalOpen && activeMode !== 'video_preview' && (
        <VideoPreviewModal
          project={project}
          isOpen={isVideoModalOpen}
          onClose={() => setIsVideoModalOpen(false)}
          onUpdateProject={handleUpdateProject}
        />
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="w-screen h-screen bg-slate-950 flex items-center justify-center text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
