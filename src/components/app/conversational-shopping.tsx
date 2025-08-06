'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Mic, Search } from 'lucide-react';
import { handleConverse } from '@/app/actions';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { ConverseOutput } from '@/ai/flows/conversational-shopping';

interface ConversationalShoppingProps {
  setProducts: (products: ConverseOutput['products']) => void;
  setLoading: (loading: boolean) => void;
  setSpokenResponse: (response: string | null) => void;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="bg-accent hover:bg-accent/90 text-accent-foreground focus-visible:ring-ring">
      {pending ? 'Searching...' : 'Search'}
      <Search className="ml-2 h-5 w-5" />
    </Button>
  );
}

export function ConversationalShopping({ setProducts, setLoading, setSpokenResponse }: ConversationalShoppingProps) {
  const { toast } = useToast();
  const initialState = { result: null, error: null };
  const [state, formAction] = useActionState(handleConverse, initialState);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check for SpeechRecognition API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (inputRef.current) {
          inputRef.current.value = transcript;
        }
      };
      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  useEffect(() => {
    setLoading(false);
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Oops! Something went wrong.',
        description: state.error,
      });
      setProducts([]);
      setSpokenResponse(null);
    }
    if (state.result) {
      setProducts(state.result.products);
      setSpokenResponse(state.result.spokenResponse);
    }
  }, [state, toast, setProducts, setLoading, setSpokenResponse]);
  
  const clientAction = async (formData: FormData) => {
    setLoading(true);
    setProducts([]);
    setSpokenResponse(null);
    formAction(formData);
  };

  return (
    <div className="bg-card p-6 rounded-lg shadow-sm">
      <form action={clientAction}>
        <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full relative">
                <label htmlFor="search-query" className="sr-only">Search for products</label>
                <Input
                  ref={inputRef}
                  id="search-query"
                  name="query"
                  type="text"
                  placeholder="e.g., 'Find me the best Nike shoes under $100'"
                  className="text-base pr-10"
                  required
                />
                {recognitionRef.current && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className={`absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 ${isListening ? 'text-primary animate-pulse' : ''}`}
                    onClick={toggleListening}
                    aria-label="Use voice search"
                  >
                    <Mic className="h-5 w-5" />
                  </Button>
                )}
            </div>
            <SubmitButton />
        </div>
      </form>
    </div>
  );
}
