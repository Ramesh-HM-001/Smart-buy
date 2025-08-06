'use client';

import { useState, useEffect, useRef } from 'react';
import { AppHeader } from '@/components/app/header';
import { ConversationalShopping } from '@/components/app/conversational-shopping';
import { ProductGrid } from '@/components/app/product-grid';
import { DealHunter } from '@/components/app/deal-hunter';
import { SmartSuggestions } from '@/components/app/smart-suggestions';
import { ProductComparison } from '@/components/app/product-comparison';
import { Skeleton } from '@/components/ui/skeleton';
import type { ConverseOutput } from '@/ai/flows/conversational-shopping';
import { handleTextToSpeech } from './actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

function ProductGridSkeleton() {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="flex flex-col space-y-3 rounded-lg overflow-hidden">
                    <Skeleton className="h-48 w-full" />
                    <div className="p-4 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </div>
            ))}
        </div>
    )
}

export default function Home() {
  const [products, setProducts] = useState<ConverseOutput['products']>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [spokenResponse, setSpokenResponse] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  const synthesizeSpeech = async (text: string) => {
    setIsSynthesizing(true);
    setAudioUrl(null);
    const { audio, error } = await handleTextToSpeech(text);
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Speech Synthesis Failed',
        description: error,
      });
    } else if (audio) {
      setAudioUrl(audio.media);
    }
    setIsSynthesizing(false);
  };

  useEffect(() => {
    if (spokenResponse) {
      synthesizeSpeech(spokenResponse);
    }
  }, [spokenResponse]);

  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
    }
  }, [audioUrl]);

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto p-4 md:p-8 space-y-8">
        <AppHeader />
        
        <ConversationalShopping 
            setProducts={setProducts} 
            setLoading={setIsLoading} 
            setSpokenResponse={setSpokenResponse}
        />

        {isSynthesizing && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Generating audio summary...</span>
            </div>
        )}
        {audioUrl && <audio ref={audioRef} src={audioUrl} className="w-full h-8 hidden" controls />}

        <div className="pt-4">
            {isLoading ? <ProductGridSkeleton /> : <ProductGrid products={products} />}
        </div>
        
        <ProductComparison />

        <div className="grid md:grid-cols-2 gap-8 pt-8">
            <DealHunter />
            <SmartSuggestions />
        </div>
      </main>
    </div>
  );
}
