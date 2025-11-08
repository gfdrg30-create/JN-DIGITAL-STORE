'use server';
/**
 * @fileOverview Generates summaries of order tracking updates using AI.
 *
 * - orderTrackingSummaries - A function that generates summaries of order tracking updates.
 * - OrderTrackingSummariesInput - The input type for the orderTrackingSummaries function.
 * - OrderTrackingSummariesOutput - The return type for the orderTrackingSummaries function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OrderTrackingSummariesInputSchema = z.object({
  trackingUpdates: z
    .string()
    .describe('The order tracking updates to summarize.'),
});
export type OrderTrackingSummariesInput = z.infer<typeof OrderTrackingSummariesInputSchema>;

const OrderTrackingSummariesOutputSchema = z.object({
  summary: z.string().describe('The summary of the order tracking updates.'),
});
export type OrderTrackingSummariesOutput = z.infer<typeof OrderTrackingSummariesOutputSchema>;

export async function orderTrackingSummaries(input: OrderTrackingSummariesInput): Promise<OrderTrackingSummariesOutput> {
  return orderTrackingSummariesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'orderTrackingSummariesPrompt',
  input: {schema: OrderTrackingSummariesInputSchema},
  output: {schema: OrderTrackingSummariesOutputSchema},
  prompt: `You are an AI assistant that summarizes order tracking updates for users.

  Summarize the following tracking updates in a concise and easy-to-understand manner:

  {{trackingUpdates}}
  `,
});

const orderTrackingSummariesFlow = ai.defineFlow(
  {
    name: 'orderTrackingSummariesFlow',
    inputSchema: OrderTrackingSummariesInputSchema,
    outputSchema: OrderTrackingSummariesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
