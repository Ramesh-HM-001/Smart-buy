'use client';

import { useActionState, useEffect, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { handleDealHunter } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle2, Info, Loader2, Tag } from 'lucide-react';
import type { DealHunterOutput } from '@/ai/flows/deal-hunter';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="animate-spin" /> : 'Hunt for Deals'}
      <Tag className="ml-2 h-4 w-4" />
    </Button>
  );
}

export function DealHunter() {
  const initialState = { result: null, error: null };
  const [state, dispatch] = useActionState(handleDealHunter, initialState);
  const [result, setResult] = useState<DealHunterOutput | null>(null);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  
  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: state.error,
      });
      setResult(null);
    }
    if (state.result) {
      setResult(state.result);
      if(state.result.shouldNotify) {
        formRef.current?.reset();
      }
    }
  }, [state, toast]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Deal Hunter</CardTitle>
        <CardDescription>Get notified of price drops for items you're watching.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={dispatch} ref={formRef} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="itemDescription">Item Description</Label>
            <Input id="itemDescription" name="itemDescription" placeholder="e.g., Sony WH-1000XM5 Headphones" required suppressHydrationWarning />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentPrice">Current Price (₹)</Label>
              <Input id="currentPrice" name="currentPrice" type="number" step="0.01" placeholder="12500.00" required suppressHydrationWarning />
            </div>
            <div className="space-y-2">
              <Label htmlFor="desiredPriceDropPercentage">Desired Drop (%)</Label>
              <Input id="desiredPriceDropPercentage" name="desiredPriceDropPercentage" type="number" placeholder="15" required suppressHydrationWarning />
            </div>
          </div>
          <SubmitButton />
        </form>
        {result && (
          <Alert className="mt-6">
            {result.shouldNotify ? <CheckCircle2 className="h-4 w-4" /> : <Info className="h-4 w-4" />}
            <AlertTitle>{result.shouldNotify ? 'Deal Alert!' : 'No Deal Yet'}</AlertTitle>
            <AlertDescription>
                {result.reason}
                {result.newPrice && ` New price: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(result.newPrice)}`}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
