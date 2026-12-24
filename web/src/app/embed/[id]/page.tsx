import React, { Suspense } from 'react';
import EmbedClientView from './EmbedClientView';

export function generateStaticParams() {
  return [
    { id: 'demo-stripe-billing' },
    { id: 'demo-linear-ai' }
  ];
}

export default async function EmbedPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="w-full h-full min-h-[400px] bg-slate-950 flex items-center justify-center text-slate-400">
          <div className="w-6 h-6 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      <EmbedClientView id={id} />
    </Suspense>
  );
}
