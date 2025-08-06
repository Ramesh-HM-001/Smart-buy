import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ConverseOutput } from '@/ai/flows/conversational-shopping';
import { ExternalLink, ShoppingCart } from 'lucide-react';

type Product = ConverseOutput['products'][0];

interface ProductGridProps {
  products: Product[];
}

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="text-center py-24 px-4 border-2 border-dashed rounded-lg">
        <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium text-foreground">Your shopping journey starts here</h3>
        <p className="mt-1 text-sm text-muted-foreground">Use the search bar above to find anything you need.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product, index) => (
        <Card key={`${product.name}-${index}`} className="flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
          <CardHeader className="p-0">
            <div className="relative w-full h-48 bg-secondary">
              <Image
                src={product.imageUrl || 'https://placehold.co/600x400.png'}
                alt={product.name}
                fill
                className="object-cover"
                data-ai-hint="product image"
              />
            </div>
          </CardHeader>
          <CardContent className="p-4 flex-grow flex flex-col">
            <div className="flex justify-between items-start gap-2 mb-2">
                <CardTitle className="text-lg leading-tight">{product.name}</CardTitle>
                <Badge variant="secondary">{product.source}</Badge>
            </div>
            <CardDescription className="text-sm flex-grow">{product.description}</CardDescription>
          </CardContent>
          <CardFooter className="p-4 flex items-center justify-between mt-auto">
            <p className="text-xl font-semibold" style={{ color: 'hsl(var(--primary))' }}>
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)}
            </p>
            <Button asChild variant="outline" size="sm">
              <a href={product.link} target="_blank" rel="noopener noreferrer">
                View
                <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
