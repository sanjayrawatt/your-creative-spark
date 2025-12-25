import { Plus } from 'lucide-react';

interface AddWidgetPlaceholderProps {
  onClick: () => void;
}

export const AddWidgetPlaceholder = ({ onClick }: AddWidgetPlaceholderProps) => {
  return (
    <button
      onClick={onClick}
      className="group flex min-h-[200px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border/50 bg-card/30 p-6 transition-all duration-300 hover:border-primary/50 hover:bg-card/50"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 transition-all duration-300 group-hover:bg-primary/20 group-hover:scale-110">
        <Plus className="h-6 w-6 text-primary" />
      </div>
      <span className="font-medium text-foreground">Add Widget</span>
      <span className="mt-1 text-sm text-muted-foreground">
        Connect to a finance API and create a custom widget
      </span>
    </button>
  );
};
