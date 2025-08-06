'use server';

/**
 * @fileOverview A product comparison AI agent.
 *
 * - compareProduct - A function that handles the product comparison process.
 * - ProductComparisonInput - The input type for the compareProduct function.
 * - ProductComparisonOutput - The return type for the compareProduct function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProductComparisonInputSchema = z.object({
  query: z.string().describe('The user query for comparing a product.'),
});
export type ProductComparisonInput = z.infer<typeof ProductComparisonInputSchema>;

const ProductComparisonOutputSchema = z.object({
  productTitle: z.string().describe('The title of the product being compared.'),
  comparison: z.array(
    z.object({
      site: z.string().describe('The name of the e-commerce site (e.g., Amazon, Flipkart, Meesho).'),
      price: z.string().describe('The final price of the product after discounts.'),
      delivery: z.string().describe('The estimated delivery time.'),
      rating: z.string().describe('The product rating and number of reviews.'),
      link: z.string().describe('A direct link to the product page.'),
    })
  ).describe('A list of comparison results from different websites.'),
  bestValue: z.string().describe('A summary suggesting the best value option.'),
});
export type ProductComparisonOutput = z.infer<typeof ProductComparisonOutputSchema>;

export async function compareProduct(input: ProductComparisonInput): Promise<ProductComparisonOutput> {
  return compareProductFlow(input);
}

const prompt = ai.definePrompt({
  name: 'compareProductPrompt',
  input: {schema: ProductComparisonInputSchema},
  output: {schema: ProductComparisonOutputSchema},
  prompt: `You are a smart AI shopping assistant that compares products across popular e-commerce websites — Amazon, Flipkart, and Meesho — to find the best prices, discounts, and overall value for the user.

  Your objective is to help the user compare a specific product across these websites based on:
  - Price (including offers/discounts)
  - Shipping cost & delivery time
  - Ratings & number of reviews
  - Seller reliability
  - Availability (in stock / out of stock)

  User Query: "Compare the best price for {{{query}}} on Amazon, Flipkart, and Meesho."

  Your output must include:
  - Product Title
  - For each site (Amazon / Flipkart / Meesho):
    - Site Name
    - Final Price (after discounts)
    - Delivery estimate
    - Product rating & review count
    - A valid, direct product link. Ensure the link is accurate and leads to the correct product page.
  - A summary of the best value option, highlighted.
  `,
});

const compareProductFlow = ai.defineFlow(
  {
    name: 'compareProductFlow',
    inputSchema: ProductComparisonInputSchema,
    outputSchema: ProductComparisonOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
