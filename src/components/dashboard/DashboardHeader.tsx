import { Plus, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DashboardHeaderProps {
  widgetCount: number;
  onAddWidget: () => void;
}

export const DashboardHeader = ({ widgetCount, onAddWidget }: DashboardHeaderProps) => {
  return (
    <header className="glass-card sticky top-0 z-50 border-b border-border/50 px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 glow-effect">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Finance Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              {widgetCount > 0 
                ? `${widgetCount} active widget${widgetCount > 1 ? 's' : ''} • Real-time data`
                : 'Connect to APIs and build your custom dashboard'
              }
            </p>
          </div>
        </div>
        
        <Button onClick={onAddWidget} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Widget
        </Button>
      </div>
    </header>
  );
};
