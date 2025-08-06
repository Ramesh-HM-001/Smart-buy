'use server';

import { z } from 'zod';
import { converse, ConverseInput, ConverseOutput } from '@/ai/flows/conversational-shopping';
import { dealHunter, DealHunterInput, DealHunterOutput } from '@/ai/flows/deal-hunter';
import { smartProductSuggestions, SmartProductSuggestionsInput, SmartProductSuggestionsOutput } from '@/ai/flows/smart-product-suggestions';
import { compareProduct, ProductComparisonInput, ProductComparisonOutput } from '@/ai/flows/product-comparison';
import { textToSpeech, TextToSpeechInput, TextToSpeechOutput } from '@/ai/flows/text-to-speech';

const conversationalSchema = z.object({
  query: z.string().min(3, 'Query must be at least 3 characters long.'),
});

export async function handleConverse(
  prevState: any,
  formData: FormData,
): Promise<{ result: ConverseOutput | null; error: string | null }> {
  try {
    const validatedFields = conversationalSchema.safeParse({
      query: formData.get('query'),
    });

    if (!validatedFields.success) {
      return {
        result: null,
        error: validatedFields.error.flatten().fieldErrors.query?.[0] || 'Invalid input.',
      };
    }

    const input: ConverseInput = { query: validatedFields.data.query };
    // Simulate a network delay for better loading state visibility
    await new Promise(resolve => setTimeout(resolve, 1000));
    const result = await converse(input);

    return { result, error: null };
  } catch (e: any) {
    console.error(e);
    return { result: null, error: 'Failed to get products. Please try again.' };
  }
}

const dealHunterSchema = z.object({
    itemDescription: z.string().min(1, 'Item description is required.'),
    currentPrice: z.coerce.number().min(0, 'Price must be a positive number.'),
    desiredPriceDropPercentage: z.coerce.number().min(1, 'Percentage must be at least 1.').max(100, 'Percentage must be 100 or less.'),
});

export async function handleDealHunter(
    prevState: any,
    formData: FormData
): Promise<{ result: DealHunterOutput | null; error: string | null }> {
    try {
        const formValues = {
            itemDescription: formData.get('itemDescription'),
            currentPrice: formData.get('currentPrice'),
            desiredPriceDropPercentage: formData.get('desiredPriceDropPercentage'),
        };
        const validatedFields = dealHunterSchema.safeParse(formValues);

        if (!validatedFields.success) {
            const errors = validatedFields.error.flatten().fieldErrors;
            const errorMessage = Object.values(errors).flat().join(', ') || 'Invalid input.';
            return {
                result: null,
                error: errorMessage,
            };
        }

        const input: DealHunterInput = validatedFields.data;
        const result = await dealHunter(input);

        return { result, error: null };
    } catch (e: any) {
        console.error(e);
        return { result: null, error: 'Failed to hunt for deals. Please try again.' };
    }
}

export async function handleSmartSuggestions(): Promise<{ suggestions: SmartProductSuggestionsOutput | null; error: string | null }> {
    try {
        // In a real app, you'd fetch this data from a database.
        const mockData: SmartProductSuggestionsInput = {
            purchaseHistory: 'User bought: a coffee maker, running shoes, and a fantasy novel.',
            browsingData: 'User browsed: smart watches, bluetooth headphones, and travel backpacks.',
        };
        
        const suggestions = await smartProductSuggestions(mockData);

        return { suggestions, error: null };
    } catch(e: any) {
        console.error(e);
        return { suggestions: null, error: 'Failed to get suggestions. Please try again.' };
    }
}

const comparisonSchema = z.object({
  query: z.string().min(3, 'Query must be at least 3 characters long.'),
});

export async function handleProductComparison(
  prevState: any,
  formData: FormData,
): Promise<{ result: ProductComparisonOutput | null; error: string | null }> {
  try {
    const validatedFields = comparisonSchema.safeParse({
      query: formData.get('query'),
    });

    if (!validatedFields.success) {
      return {
        result: null,
        error: validatedFields.error.flatten().fieldErrors.query?.[0] || 'Invalid input.',
      };
    }

    const input: ProductComparisonInput = { query: validatedFields.data.query };
    const result = await compareProduct(input);

    return { result, error: null };
  } catch (e: any) {
    console.error(e);
    return { result: null, error: 'Failed to compare products. Please try again.' };
  }
}

const ttsSchema = z.string();

export async function handleTextToSpeech(
  text: string
): Promise<{ audio: TextToSpeechOutput | null; error: string | null }> {
  try {
    const validatedText = ttsSchema.safeParse(text);
    if (!validatedText.success) {
      return { audio: null, error: 'Invalid text for text-to-speech.' };
    }
    const result = await textToSpeech(validatedText.data);
    return { audio: result, error: null };
  } catch (e: any) {
    console.error(e);
    return { audio: null, error: 'Failed to convert text to speech.' };
  }
}
