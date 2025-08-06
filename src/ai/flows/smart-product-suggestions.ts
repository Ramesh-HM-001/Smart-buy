'use server';

/**
 * @fileOverview A smart product suggestion AI agent.
 *
 * - smartProductSuggestions - A function that handles the product suggestion process.
 * - SmartProductSuggestionsInput - The input type for the smartProductSuggestions function.
 * - SmartProductSuggestionsOutput - The return type for the smartProductSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartProductSuggestionsInputSchema = z.object({
  purchaseHistory: z.string().describe('The user purchase history.'),
  browsingData: z.string().describe('The user browsing data.'),
});
export type SmartProductSuggestionsInput = z.infer<typeof SmartProductSuggestionsInputSchema>;

const SmartProductSuggestionsOutputSchema = z.object({
  productSuggestions: z.array(z.string()).describe('The list of suggested products.'),
});
export type SmartProductSuggestionsOutput = z.infer<typeof SmartProductSuggestionsOutputSchema>;

export async function smartProductSuggestions(input: SmartProductSuggestionsInput): Promise<SmartProductSuggestionsOutput> {
  return smartProductSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartProductSuggestionsPrompt',
  input: {schema: SmartProductSuggestionsInputSchema},
  output: {schema: SmartProductSuggestionsOutputSchema},
  prompt: `You are an AI shopping assistant. Based on the user's purchase history and browsing data, you will suggest a list of products that the user might be interested in.

Purchase History: {{{purchaseHistory}}}
Browsing Data: {{{browsingData}}}

Suggest products:`,
});

const smartProductSuggestionsFlow = ai.defineFlow(
  {
    name: 'smartProductSuggestionsFlow',
    inputSchema: SmartProductSuggestionsInputSchema,
    outputSchema: SmartProductSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
