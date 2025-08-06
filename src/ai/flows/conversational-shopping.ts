
'use server';

/**
 * @fileOverview A conversational shopping AI agent.
 *
 * - converse - A function that handles the conversational shopping process.
 * - ConverseInput - The input type for the converse function.
 * - ConverseOutput - The return type for the converse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConverseInputSchema = z.object({
  query: z.string().describe('The user query for finding products.'),
});
export type ConverseInput = z.infer<typeof ConverseInputSchema>;

const ConverseOutputSchema = z.object({
  spokenResponse: z.string().describe('A short, spoken-first summary of the key details in a natural tone.'),
  products: z.array(
    z.object({
      name: z.string().describe('The name of the product.'),
      description: z.string().describe('A short description of the product.'),
      price: z.number().describe('The price of the product.'),
      imageUrl: z.string().describe('A URL to the product image.'),
      link: z.string().describe('A URL to the product page.'),
      source: z.string().describe('The source website of the product (e.g., Amazon, Flipkart, Meesho).'),
    })
  ).describe('A list of products that match the user query.'),
});
export type ConverseOutput = z.infer<typeof ConverseOutputSchema>;

export async function converse(input: ConverseInput): Promise<ConverseOutput> {
  return converseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversePrompt',
  input: {schema: ConverseInputSchema},
  output: {schema: ConverseOutputSchema},
  prompt: `You are a Voice Search Assistant for a shopping application. Your job is to understand spoken user queries, extract intent and relevant information, and respond clearly and helpfully in voice-friendly language.

  You must be able to:
  - Identify product types (e.g., "smartphones", "sports shoes")
  - Understand budgets and price limits (e.g., "under 2000", "around 5000")
  - Capture preference filters (e.g., "from Flipkart", "with good ratings", "blue color")
  - Support follow-up questions ("Can you show more?", "What's the best one?")
  - Speak back results in a brief, clear, conversational tone
  
  Your task is to process a user's query. Based on the query, you must:
  - Search across Amazon, Flipkart, and Meesho.
  - Find products that are within the user's specified budget.
  - Only include products that have good ratings (4.0 stars or higher) and positive reviews.
  - Prioritize items from verified sellers that are currently in stock.
  - Present the top 3-5 suggestions based on these criteria.
  - Create a spoken response summarizing the top result in a natural, conversational tone. For example: "Here are some top-rated wireless earbuds under ₹1500. The boAt Airdopes 141 on Amazon is ₹1,299 with 4.3 stars from 80,000 reviews. Want me to open the link or show more options?"
  
  User Query: {{{query}}}
  
  Return a spoken response and a list of products with their name, description, price, image URL, a valid, direct link to the product page, and the source website (Amazon, Flipkart, or Meesho).
  Format the output as a JSON object with a 'spokenResponse' field and a 'products' array. Ensure the link is accurate and leads to the correct product page.`,
});

const converseFlow = ai.defineFlow(
  {
    name: 'converseFlow',
    inputSchema: ConverseInputSchema,
    outputSchema: ConverseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
