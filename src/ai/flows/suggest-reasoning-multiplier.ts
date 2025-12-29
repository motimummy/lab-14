'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting a pricing multiplier based on market trends.
 *
 * - suggestReasoningMultiplier - A function that suggests a pricing multiplier based on market trends.
 * - SuggestReasoningMultiplierInput - The input type for the suggestReasoningMultiplier function.
 * - SuggestReasoningMultiplierOutput - The return type for the suggestReasoningMultiplier function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestReasoningMultiplierInputSchema = z.object({
  marketTrends: z
    .string()
    .describe('The current market trends and conditions relevant to pricing.'),
  eventDemand: z
    .string()
    .describe('The current demand for the event or product.'),
  timingFactors: z
    .string()
    .describe('The timing factors that may influence pricing.'),
});
export type SuggestReasoningMultiplierInput = z.infer<
  typeof SuggestReasoningMultiplierInputSchema
>;

const SuggestReasoningMultiplierOutputSchema = z.object({
  suggestedMultiplier: z
    .number()
    .describe(
      'The suggested pricing multiplier based on market trends and other factors.'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the suggested multiplier, explaining how market trends, event demand, and timing factors were considered.'
    ),
});
export type SuggestReasoningMultiplierOutput = z.infer<
  typeof SuggestReasoningMultiplierOutputSchema
>;

export async function suggestReasoningMultiplier(
  input: SuggestReasoningMultiplierInput
): Promise<SuggestReasoningMultiplierOutput> {
  return suggestReasoningMultiplierFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestReasoningMultiplierPrompt',
  input: {schema: SuggestReasoningMultiplierInputSchema},
  output: {schema: SuggestReasoningMultiplierOutputSchema},
  prompt: `You are an expert pricing strategist. Analyze the provided market trends, event demand, and timing factors to suggest an optimal pricing multiplier.

Market Trends: {{{marketTrends}}}
Event Demand: {{{eventDemand}}}
Timing Factors: {{{timingFactors}}}

Consider these factors carefully and provide a suggested pricing multiplier along with a clear explanation of your reasoning. The multiplier should be a number.

Here is the multiplier suggestion:
`,
});

const suggestReasoningMultiplierFlow = ai.defineFlow(
  {
    name: 'suggestReasoningMultiplierFlow',
    inputSchema: SuggestReasoningMultiplierInputSchema,
    outputSchema: SuggestReasoningMultiplierOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
