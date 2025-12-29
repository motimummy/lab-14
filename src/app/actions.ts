'use server';

import { suggestReasoningMultiplier, type SuggestReasoningMultiplierInput } from '@/ai/flows/suggest-reasoning-multiplier';
import { z } from 'zod';

const actionSchema = z.object({
  marketTrends: z.string(),
  eventDemand: z.string(),
  timingFactors: z.string(),
});

export async function getAISuggestion(input: SuggestReasoningMultiplierInput) {
  const parsedInput = actionSchema.safeParse(input);

  if (!parsedInput.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const result = await suggestReasoningMultiplier(parsedInput.data);
    return { success: true, data: result };
  } catch (error) {
    console.error('AI Error:', error);
    return { success: false, error: 'Failed to get AI suggestion. Please try again.' };
  }
}
