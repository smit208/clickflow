/**
 * ClickFlow - AI Script & Copywriting Enhancer
 * Automatically crafts high-converting launch copy, punchy voiceover scripts,
 * and customer walkthrough instructions.
 */

export interface ScriptSuggestion {
  style: 'punchy' | 'onboarding' | 'technical';
  title: string;
  description: string;
  voiceover: string;
}

export function generateSmartSuggestions(
  currentTitle: string,
  stepIndex: number,
  totalSteps: number
): ScriptSuggestion[] {
  const cleanTitle = currentTitle.replace(/^Click\s+/i, '').replace(/["']/g, '');

  return [
    {
      style: 'punchy',
      title: `${cleanTitle}`,
      description: `Seamlessly trigger ${cleanTitle.toLowerCase()} with zero friction or setup delays.`,
      voiceover: `With one click on ${cleanTitle}, the action completes instantly without any manual configuration.`
    },
    {
      style: 'onboarding',
      title: `Step ${stepIndex + 1}: Select ${cleanTitle}`,
      description: `Click ${cleanTitle} to continue your product walkthrough and see real-time updates.`,
      voiceover: `Next, select ${cleanTitle} to advance through the workflow and unlock the next feature.`
    },
    {
      style: 'technical',
      title: `Execute: ${cleanTitle}`,
      description: `Dispatches verified action payload and triggers automated backend webhooks in under 40ms.`,
      voiceover: `This triggers the secure endpoint for ${cleanTitle}, executing the background worker with live verification.`
    }
  ];
}
