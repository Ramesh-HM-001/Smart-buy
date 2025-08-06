'use server';

/**
 * @fileOverview This file contains the Genkit flow for the DealHunter feature.
 *
 * It allows users to receive notifications of significant price drops on items they are interested in.
 *
 * - dealHunter - A function that handles the deal hunting process.
 * - DealHunterInput - The input type for the dealHunter function.
 * - DealHunterOutput - The return type for the dealHunter function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DealHunterInputSchema = z.object({
  itemDescription: z.string().describe('The description of the item the user is interested in.'),
  currentPrice: z.number().describe('The current price of the item.'),
  desiredPriceDropPercentage: z
    .number()
    .describe('The percentage of price drop the user is looking for.'),
});
export type DealHunterInput = z.infer<typeof DealHunterInputSchema>;

const DealHunterOutputSchema = z.object({
  shouldNotify: z.boolean().describe('Whether the user should be notified about the price drop.'),
  newPrice: z.number().optional().describe('The new price of the item if a price drop is detected.'),
  reason: z.string().optional().describe('The reason for the notification or lack thereof.'),
});
export type DealHunterOutput = z.infer<typeof DealHunterOutputSchema>;

export async function dealHunter(input: DealHunterInput): Promise<DealHunterOutput> {
  return dealHunterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dealHunterPrompt',
  input: {schema: DealHunterInputSchema},
  output: {schema: DealHunterOutputSchema},
  prompt: `You are a deal hunting expert. A user is interested in an item and wants to be notified when the price drops by a certain percentage.

  Item description: {{{itemDescription}}}
  Current price: {{{currentPrice}}}
  Desired price drop percentage: {{{desiredPriceDropPercentage}}}

  Determine if the user should be notified based on the current price, desired price drop percentage, and item description. If the price has dropped by the desired percentage or more, set shouldNotify to true and include the new price and a reason for the notification. Otherwise, set shouldNotify to false and provide a reason why the user should not be notified.
  `,
});

const dealHunterFlow = ai.defineFlow(
  {
    name: 'dealHunterFlow',
    inputSchema: DealHunterInputSchema,
    outputSchema: DealHunterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
