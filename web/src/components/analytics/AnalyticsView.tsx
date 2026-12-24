'use client';

import React from 'react';
import {
  BarChart2,
  TrendingUp,
  Users,
  CheckCircle2,
  MousePointerClick,
  Clock,
  ArrowUpRight,
  Info
} from 'lucide-react';
import { DemoProject } from '@/types/demo';

interface AnalyticsViewProps {
  project: DemoProject;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ project }) => {
  const views = project.analytics?.views || 1240;
  const completions = project.analytics?.completions || 780;
  const ctaClicks = project.analytics?.ctaClicks || 310;

  const completionRate = Math.round((completions / views) * 100);
  const conversionRate = Math.round((ctaClicks / views) * 100);

  const steps = project.steps;

  return (
    <div className="flex-1 w-full h-full bg-slate-950 p-8 overflow-y-auto select-none text-slate-100">
      <div className="max-w-5xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-black tracking-tight text-white">
              Engagement & Conversion Analytics
            </h2>
            <p className="text-xs text-slate-400">
              Real-time funnel metrics for &ldquo;{project.title}&rdquo;
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Tracking Active
            </span>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-4 gap-4">
          {/* Card 1: Total Views */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Views</span>
              <Users className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{views.toLocaleString()}</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                ▲ 24%
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">Unique demo visitors</p>
          </div>

          {/* Card 2: Completion Rate */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Completion Rate</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{completionRate}%</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                +12% vs SaaS avg
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">{completions} visitors finished all steps</p>
          </div>

          {/* Card 3: CTA Conversions */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">CTA Conversion</span>
              <MousePointerClick className="w-4 h-4 text-purple-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{conversionRate}%</span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                {ctaClicks} leads
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">Clicked &ldquo;{project.cta.buttonText}&rdquo;</p>
          </div>

          {/* Card 4: Avg Dwell Time */}
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Avg Dwell Time</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">48s</span>
              <span className="text-xs font-bold text-emerald-400">8.4x video</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">Time actively interacting</p>
          </div>
        </div>

        {/* Step-by-Step Retention Funnel */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
          <h3 className="text-sm font-bold text-white mb-1">Step-by-Step Retention Funnel</h3>
          <p className="text-xs text-slate-400 mb-6">
            Identify exact steps where visitors hesitate or drop off
          </p>

          <div className="flex flex-col gap-4">
            {steps.map((step, idx) => {
              // Simulated drop-off calculation
              const stepVisitors = Math.round(views * Math.pow(0.88, idx));
              const retentionPct = Math.round((stepVisitors / views) * 100);

              return (
                <div key={step.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-400 w-5">#{idx + 1}</span>
                      <span className="font-semibold text-white">{step.caption}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-slate-400">{stepVisitors} visitors</span>
                      <span className="font-bold text-indigo-400 w-12 text-right">
                        {retentionPct}%
                      </span>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${retentionPct}%`,
                        backgroundColor: project.brandColor
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Industry Benchmarks Benchmark Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/20 flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex-shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-1">Why Interactive Demos Outperform Static Media</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              According to recent B2B SaaS conversion research, interactive product walkthroughs increase page conversion by <strong>40% to 70%</strong> compared to static screenshots, and achieve <strong>6x higher completion rates</strong> than traditional video players because users learn by doing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
