'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { handleProductComparison, handleTextToSpeech } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Loader2, Search, Trophy, Volume2 } from 'lucide-react';
import type { ProductComparisonOutput } from '@/ai/flows/product-comparison';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="animate-spin" /> : 'Compare'}
      <Search className="ml-2 h-4 w-4" />
    </Button>
  );
}

function ComparisonSkeleton() {
    return (
        <div className="space-y-4 mt-6">
            <Skeleton className="h-8 w-3/4" />
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead><Skeleton className="h-5 w-16" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-20" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-24" /></TableHead>
                            <TableHead><Skeleton className="h-5 w-32" /></TableHead>
                            <TableHead className="text-right"><Skeleton className="h-5 w-12" /></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Array.from({ length: 3 }).map((_, index) => (
                            <TableRow key={index}>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-16" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <Skeleton className="h-10 w-full" />
        </div>
    );
}

export function ProductComparison() {
  const initialState = { result: null, error: null };
  const [state, formAction] = useActionState(handleProductComparison, initialState);
  const [result, setResult] = useState<ProductComparisonOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);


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
    setIsLoading(false);
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Comparison Failed',
        description: state.error,
      });
      setResult(null);
    }
    if (state.result) {
      setResult(state.result);
      if (state.result.bestValue) {
        synthesizeSpeech(state.result.bestValue);
      }
      formRef.current?.reset();
    }
  }, [state, toast]);

  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
    }
  }, [audioUrl]);

  const clientAction = async (formData: FormData) => {
    setIsLoading(true);
    setResult(null);
    setAudioUrl(null);
    formAction(formData);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Comparison</CardTitle>
        <CardDescription>Find the best price across Amazon, Flipkart, and Meesho.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={clientAction} ref={formRef} className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full">
                <Label htmlFor="productQuery" className="sr-only">Product to Compare</Label>
                <Input
                id="productQuery"
                name="query"
                placeholder="e.g., Samsung Galaxy M14 5G (6GB RAM)"
                required
                />
            </div>
            <SubmitButton />
          </div>
        </form>

        {isLoading && <ComparisonSkeleton />}

        {result && (
          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-2">{result.productTitle}</h3>
            <div className="border rounded-lg overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Site</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Delivery</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead className="text-right">Link</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {result.comparison.map((item) => (
                        <TableRow key={item.site}>
                            <TableCell className="font-medium">{item.site}</TableCell>
                            <TableCell>{item.price}</TableCell>
                            <TableCell>{item.delivery}</TableCell>
                            <TableCell>{item.rating}</TableCell>
                            <TableCell className="text-right">
                            <Button asChild variant="outline" size="sm">
                                <a href={item.link} target="_blank" rel="noopener noreferrer">
                                View <ExternalLink className="ml-2 h-4 w-4" />
                                </a>
                            </Button>
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            <Alert className="mt-4 border-primary/50">
              <div className="flex justify-between items-center w-full">
                  <div>
                    <div className="flex items-center">
                        <Trophy className="h-4 w-4" />
                        <AlertTitle className="text-primary ml-2">Best Value</AlertTitle>
                    </div>
                    <AlertDescription>{result.bestValue}</AlertDescription>
                  </div>
                  {isSynthesizing ? (
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  ) : audioUrl ? (
                      <audio ref={audioRef} src={audioUrl} controls className="h-8"/>
                  ) : (
                    <Button variant="ghost" size="icon" onClick={() => synthesizeSpeech(result.bestValue)}>
                        <Volume2 className="h-5 w-5 text-primary"/>
                    </Button>
                  )}
              </div>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
