import { useEffect, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RefreshCw, Settings, Trash2, GripVertical, AlertCircle } from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import type { Widget, WidgetField } from '@/types/widget';
import { fetchWidgetData, getNestedValue } from '@/lib/api';
import { useDashboardStore } from '@/store/dashboardStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface WidgetCardProps {
  widget: Widget;
  onEdit: (widget: Widget) => void;
}

export const WidgetCard = ({ widget, onEdit }: WidgetCardProps) => {
  const { updateWidget, removeWidget } = useDashboardStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const refreshData = async () => {
    updateWidget(widget.id, { isLoading: true, error: undefined });
    
    const result = await fetchWidgetData(widget.apiUrl);
    
    if (result.success && result.data) {
      updateWidget(widget.id, {
        data: result.data,
        lastUpdated: new Date().toLocaleTimeString(),
        isLoading: false,
      });
    } else {
      updateWidget(widget.id, {
        error: result.error,
        isLoading: false,
      });
    }
  };

  useEffect(() => {
    refreshData();
    
    if (widget.refreshInterval > 0) {
      intervalRef.current = setInterval(refreshData, widget.refreshInterval * 1000);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [widget.apiUrl, widget.refreshInterval]);

  const getFieldValues = (): WidgetField[] => {
    if (!widget.data) return widget.selectedFields;
    
    return widget.selectedFields.map((field) => ({
      ...field,
      value: getNestedValue(widget.data!, field.path) as string | number,
    }));
  };

  const renderCardView = () => {
    const fields = getFieldValues();
    
    return (
      <div className="space-y-3">
        {fields.map((field) => (
          <div key={field.path} className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{field.label}</span>
            <span className="font-mono text-sm font-medium text-primary">
              {field.value !== undefined ? String(field.value) : '—'}
            </span>
          </div>
        ))}
      </div>
    );
  };

  const renderTableView = () => {
    const fields = getFieldValues();
    
    // Check if any field is an array
    const arrayField = widget.selectedFields.find((f) => {
      const value = widget.data ? getNestedValue(widget.data, f.path) : null;
      return Array.isArray(value);
    });
    
    if (arrayField && widget.data) {
      const arrayData = getNestedValue(widget.data, arrayField.path) as Record<string, unknown>[];
      
      if (Array.isArray(arrayData) && arrayData.length > 0) {
        const columns = Object.keys(arrayData[0]).slice(0, 5);
        
        return (
          <div className="max-h-[300px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col} className="text-muted-foreground">
                      {col}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {arrayData.slice(0, 10).map((row, i) => (
                  <TableRow key={i}>
                    {columns.map((col) => (
                      <TableCell key={col} className="font-mono text-sm">
                        {String(row[col] ?? '—')}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="mt-2 text-xs text-muted-foreground">
              Showing {Math.min(10, arrayData.length)} of {arrayData.length} items
            </p>
          </div>
        );
      }
    }
    
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-muted-foreground">Field</TableHead>
            <TableHead className="text-muted-foreground">Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fields.map((field) => (
            <TableRow key={field.path}>
              <TableCell className="text-muted-foreground">{field.label}</TableCell>
              <TableCell className="font-mono">{String(field.value ?? '—')}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  const renderChartView = () => {
    const fields = getFieldValues();
    
    // Try to find numeric data for chart
    const numericFields = fields.filter(
      (f) => typeof f.value === 'number' || !isNaN(Number(f.value))
    );
    
    if (numericFields.length === 0) {
      return (
        <div className="flex h-[200px] items-center justify-center text-muted-foreground">
          No numeric data available for chart
        </div>
      );
    }
    
    const chartData = numericFields.map((f) => ({
      name: f.label,
      value: Number(f.value),
    }));
    
    return (
      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 16% 22%)" />
            <XAxis 
              dataKey="name" 
              stroke="hsl(215 20% 55%)" 
              fontSize={12}
              tick={{ fill: 'hsl(215 20% 55%)' }}
            />
            <YAxis 
              stroke="hsl(215 20% 55%)" 
              fontSize={12}
              tick={{ fill: 'hsl(215 20% 55%)' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(220 18% 13%)',
                border: '1px solid hsl(220 16% 22%)',
                borderRadius: '8px',
              }}
            />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="hsl(160 84% 39%)" 
              strokeWidth={2}
              dot={{ fill: 'hsl(160 84% 39%)' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const renderContent = () => {
    if (widget.isLoading && !widget.data) {
      return (
        <div className="flex h-[150px] items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin text-primary" />
        </div>
      );
    }
    
    if (widget.error) {
      return (
        <div className="flex h-[150px] flex-col items-center justify-center gap-2 text-destructive">
          <AlertCircle className="h-8 w-8" />
          <p className="text-sm">{widget.error}</p>
          <Button variant="outline" size="sm" onClick={refreshData}>
            Retry
          </Button>
        </div>
      );
    }
    
    if (widget.selectedFields.length === 0) {
      return (
        <div className="flex h-[150px] items-center justify-center text-muted-foreground">
          No fields selected
        </div>
      );
    }

    switch (widget.displayMode) {
      case 'table':
        return renderTableView();
      case 'chart':
        return renderChartView();
      default:
        return renderCardView();
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`glass-card group rounded-xl p-4 transition-all duration-200 ${
        isDragging ? 'opacity-50 ring-2 ring-primary' : ''
      }`}
    >
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-2">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none opacity-0 transition-opacity group-hover:opacity-100"
          >
            <GripVertical className="h-5 w-5 text-muted-foreground" />
          </button>
          <div>
            <h3 className="flex items-center gap-2 font-semibold text-foreground">
              {widget.name}
              <Badge variant="secondary" className="text-xs">
                {widget.displayMode}
              </Badge>
            </h3>
          </div>
        </div>
        
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            onClick={refreshData}
            disabled={widget.isLoading}
            className="h-8 w-8"
          >
            <RefreshCw className={`h-4 w-4 ${widget.isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(widget)}
            className="h-8 w-8"
          >
            <Settings className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeWidget(widget.id)}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {renderContent()}
      
      {widget.lastUpdated && (
        <p className="mt-4 text-xs text-muted-foreground">
          Last updated: {widget.lastUpdated}
        </p>
      )}
    </div>
  );
};
