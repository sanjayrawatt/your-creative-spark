import { BarChart3, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onAddWidget: () => void;
}

export const EmptyState = ({ onAddWidget }: EmptyStateProps) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <div className="animate-fade-in text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 glow-effect animate-pulse-glow">
          <BarChart3 className="h-10 w-10 text-primary" />
        </div>
        
        <h2 className="mb-2 text-2xl font-bold text-foreground">
          Build Your Finance Dashboard
        </h2>
        <p className="mb-8 max-w-md text-muted-foreground">
          Create custom widgets by connecting to any finance API. Track stocks, 
          cryptocurrencies, forex rates, and more in real-time.
        </p>
        
        <Button onClick={onAddWidget} size="lg" className="gap-2">
          <Plus className="h-5 w-5" />
          Add Your First Widget
        </Button>
      </div>
    </div>
  );
};
