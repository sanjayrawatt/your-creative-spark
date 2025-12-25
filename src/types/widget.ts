export type DisplayMode = 'card' | 'table' | 'chart';

export interface WidgetField {
  path: string;
  label: string;
  value?: string | number;
  type?: string;
}

export interface Widget {
  id: string;
  name: string;
  apiUrl: string;
  refreshInterval: number;
  displayMode: DisplayMode;
  selectedFields: WidgetField[];
  data?: Record<string, unknown>;
  lastUpdated?: string;
  isLoading?: boolean;
  error?: string;
}

export interface DashboardState {
  widgets: Widget[];
  addWidget: (widget: Omit<Widget, 'id'>) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  reorderWidgets: (activeId: string, overId: string) => void;
}
