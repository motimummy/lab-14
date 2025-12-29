'use server';
/**
 * @fileOverview This file defines a Genkit flow for suggesting a pricing multiplier based on event demand and timing.
 *
 * - SuggestReasoningMultiplierInput - The input type for the suggestReasoningMultiplier function.
 * - SuggestReasoningMultiplierOutput - The return type for the suggestReasoningMultiplier function.
 */

import {z} from 'genkit';

const SuggestReasoningMultiplierInputSchema = z.object({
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
