import { ShoppingCart } from 'lucide-react';

export function AppHeader() {
  return (
    <header className="flex items-center justify-between p-4 border-b bg-card shadow-sm rounded-lg">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary/20 rounded-lg">
          <ShoppingCart className="w-6 h-6 text-primary-foreground" style={{ color: 'hsl(var(--primary))' }}/>
        </div>
        <h1 className="text-2xl font-bold text-foreground">SmartBuy</h1>
      </div>
    </header>
  );
}
