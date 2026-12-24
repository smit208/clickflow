import React, { Suspense } from 'react';
import DemoClientView from './DemoClientView';

export function generateStaticParams() {
  return [
    { id: 'demo-stripe-billing' },
    { id: 'demo-linear-ai' }
  ];
}

export default async function DemoPublicPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="w-screen h-screen bg-slate-950 flex items-center justify-center text-slate-400">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <DemoClientView id={id} />
    </Suspense>
  );
}
