'use server';

import { z } from 'zod';
import { type SuggestReasoningMultiplierOutput } from '@/ai/flows/suggest-reasoning-multiplier';

const DYNAMIC_PRICING_API_URL =
  'https://faas-blr1-8177d592.doserverless.co/api/v1/web/fn-4285f986-58c9-42df-bafc-343f1e07abc8/default/dynamic-ticket-pricing';
const SUM_FUNCTION_API_URL =
  'https://faas-blr1-8177d592.doserverless.co/api/v1/web/fn-4285f986-58c9-42df-bafc-343f1e07abc8/default/SumFunction';

const actionSchema = z.object({
  eventDemand: z.string(),
  timingFactors: z.string(),
});

export async function getAISuggestion(
  input: z.infer<typeof actionSchema>
): Promise<{ success: true; data: SuggestReasoningMultiplierOutput } | { success: false; error: string }> {
  const parsedInput = actionSchema.safeParse(input);

  if (!parsedInput.success) {
    return { success: false, error: 'Invalid input.' };
  }

  try {
    const response = await fetch(DYNAMIC_PRICING_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Even if marketTrends is removed from UI, the API might expect it.
      // We'll send a generic value.
      body: JSON.stringify({ ...parsedInput.data, marketTrends: "General market conditions" }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { success: false, error: `API Error: ${response.status} ${response.statusText} - ${errorText}` };
    }

    const result: SuggestReasoningMultiplierOutput = await response.json();
    return { success: true, data: result };
  } catch (error) {
    console.error('API Error:', error);
    if (error instanceof Error) {
      return { success: false, error: `Failed to get suggestion: ${error.message}` };
    }
    return { success: false, error: 'Failed to get suggestion. Please try again.' };
  }
}

const sumSchema = z.object({
  num1: z.coerce.number(),
  num2: z.coerce.number(),
});

export async function getSum(
  input: z.infer<typeof sumSchema>
): Promise<{ success: true; data: { sum: number } } | { success: false; error: string }> {
  const parsedInput = sumSchema.safeParse(input);

  if (!parsedInput.success) {
    return { success: false, error: 'Invalid input. Please provide two numbers.' };
  }

  try {
    const response = await fetch(SUM_FUNCTION_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(parsedInput.data),
    });

    if (!response.ok) {
       const errorText = await response.text();
       return { success: false, error: `API Error: ${response.status} ${response.statusText} - ${errorText}` };
    }
    const result = await response.json();
    return { success: true, data: result };

  } catch (error) {
     console.error('API Error:', error);
     if (error instanceof Error) {
        return { success: false, error: `Failed to calculate sum: ${error.message}` };
     }
    return { success: false, error: 'Failed to calculate sum. Please try again.' };
  }
}
