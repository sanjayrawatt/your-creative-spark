import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { useDashboardStore } from '@/store/dashboardStore';
import type { Widget } from '@/types/widget';
import { DashboardHeader } from './DashboardHeader';
import { EmptyState } from './EmptyState';
import { WidgetCard } from './WidgetCard';
import { AddWidgetPlaceholder } from './AddWidgetPlaceholder';
import { AddWidgetModal } from './AddWidgetModal';

export const Dashboard = () => {
  const { widgets, reorderWidgets } = useDashboardStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editWidget, setEditWidget] = useState<Widget | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      reorderWidgets(active.id as string, over.id as string);
    }
  };

  const handleAddWidget = () => {
    setEditWidget(null);
    setIsModalOpen(true);
  };

  const handleEditWidget = (widget: Widget) => {
    setEditWidget(widget);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen stripe-pattern">
      <DashboardHeader 
        widgetCount={widgets.length} 
        onAddWidget={handleAddWidget} 
      />
      
      <main className="mx-auto max-w-7xl p-6">
        {widgets.length === 0 ? (
          <EmptyState onAddWidget={handleAddWidget} />
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={widgets.map((w) => w.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {widgets.map((widget) => (
                  <WidgetCard
                    key={widget.id}
                    widget={widget}
                    onEdit={handleEditWidget}
                  />
                ))}
                <AddWidgetPlaceholder onClick={handleAddWidget} />
              </div>
            </SortableContext>
          </DndContext>
        )}
      </main>
      
      <AddWidgetModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        editWidget={editWidget}
      />
    </div>
  );
};
