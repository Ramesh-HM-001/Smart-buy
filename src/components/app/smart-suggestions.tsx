'use client';

import { useEffect, useState } from 'react';
import { handleSmartSuggestions } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Lightbulb, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function SmartSuggestions() {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const getSuggestions = async () => {
    setIsLoading(true);
    const { suggestions: result, error } = await handleSmartSuggestions();
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
    } else if (result) {
      setSuggestions(result.productSuggestions);
    }
    setIsLoading(false);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Smart Suggestions</CardTitle>
        <CardDescription>Personalized recommendations just for you.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col justify-between h-[calc(100%-76px)]">
        <div className="flex-grow">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ) : suggestions.length > 0 ? (
          <ul className="space-y-2 list-disc list-inside text-sm">
            {suggestions.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <div className="text-center text-sm text-muted-foreground py-4">
            Click the button to get your personalized suggestions based on your shopping profile!
          </div>
        )}
        </div>
        <Button onClick={getSuggestions} disabled={isLoading} className="w-full mt-4">
          {isLoading ? <Loader2 className="animate-spin" /> : 'Get My Suggestions'}
          <Lightbulb className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
