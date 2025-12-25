import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DashboardState, Widget } from '@/types/widget';
import { generateStockWidgetApiUrl } from '@/lib/financialApi';

const generateId = () => Math.random().toString(36).substring(2, 9);

// Sample widgets to show on first load - Real Financial Data
const sampleWidgets: Omit<Widget, 'id'>[] = [
  {
    name: 'Apple (AAPL)',
    apiUrl: generateStockWidgetApiUrl('AAPL', 'daily'),
    refreshInterval: 600,
    displayMode: 'card',
    selectedFields: [
      { path: 'Global Quote.01. symbol', label: 'Symbol' },
      { path: 'Global Quote.05. price', label: 'Price' },
      { path: 'Global Quote.09. change', label: 'Change' },
      { path: 'Global Quote.10. change percent', label: 'Change %' },
    ],
  },
  {
    name: 'Meta (META)',
    apiUrl: generateStockWidgetApiUrl('META', 'daily'),
    refreshInterval: 600,
    displayMode: 'card',
    selectedFields: [
      { path: 'Global Quote.01. symbol', label: 'Symbol' },
      { path: 'Global Quote.05. price', label: 'Price' },
      { path: 'Global Quote.09. change', label: 'Change' },
      { path: 'Global Quote.10. change percent', label: 'Change %' },
    ],
  },
  {
    name: 'Amazon (AMZN)',
    apiUrl: generateStockWidgetApiUrl('AMZN', 'daily'),
    refreshInterval: 600,
    displayMode: 'card',
    selectedFields: [
      { path: 'Global Quote.01. symbol', label: 'Symbol' },
      { path: 'Global Quote.05. price', label: 'Price' },
      { path: 'Global Quote.09. change', label: 'Change' },
      { path: 'Global Quote.10. change percent', label: 'Change %' },
    ],
  },
];

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      widgets: [],
      
      addWidget: (widget) => set((state) => ({
        widgets: [...state.widgets, { ...widget, id: generateId() }]
      })),
      
      removeWidget: (id) => set((state) => ({
        widgets: state.widgets.filter((w) => w.id !== id)
      })),
      
      updateWidget: (id, updates) => set((state) => ({
        widgets: state.widgets.map((w) => 
          w.id === id ? { ...w, ...updates } : w
        )
      })),
      
      reorderWidgets: (activeId, overId) => set((state) => {
        const oldIndex = state.widgets.findIndex((w) => w.id === activeId);
        const newIndex = state.widgets.findIndex((w) => w.id === overId);
        
        if (oldIndex === -1 || newIndex === -1) return state;
        
        const newWidgets = [...state.widgets];
        const [removed] = newWidgets.splice(oldIndex, 1);
        newWidgets.splice(newIndex, 0, removed);
        
        return { widgets: newWidgets };
      }),
    }),
    {
      name: 'finboard-dashboard',
      onRehydrateStorage: () => (state) => {
        // Add sample widgets if no widgets exist
        if (state && state.widgets.length === 0) {
          const widgetsWithIds = sampleWidgets.map((w) => ({
            ...w,
            id: generateId(),
          }));
          state.widgets = widgetsWithIds;
        }
      },
    }
  )
);
