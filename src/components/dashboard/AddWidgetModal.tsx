import { useState, useEffect } from "react";
import {
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Plus,
  Minus,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import type { Widget, DisplayMode, WidgetField } from "@/types/widget";
import { testApiConnection, type ApiTestResult } from "@/lib/api";
import { useDashboardStore } from "@/store/dashboardStore";
import { POPULAR_STOCKS, generateStockWidgetApiUrl } from "@/lib/financialApi";

const SAMPLE_APIS = [
  // Popular Stocks (Alpha Vantage)
  ...POPULAR_STOCKS.slice(0, 6).map((stock) => ({
    name: `${stock.symbol} - ${stock.name}`,
    url: generateStockWidgetApiUrl(stock.symbol),
    category: "Stocks",
  })),
  // Crypto
  {
    name: "Bitcoin (BTC)",
    url: "https://api.coinbase.com/v2/exchange-rates?currency=BTC",
    category: "Crypto",
  },
  {
    name: "Ethereum (ETH)",
    url: "https://api.coinbase.com/v2/exchange-rates?currency=ETH",
    category: "Crypto",
  },
  // Forex
  {
    name: "US Dollar (USD)",
    url: "https://open.er-api.com/v6/latest/USD",
    category: "Forex",
  },
  {
    name: "Euro (EUR)",
    url: "https://open.er-api.com/v6/latest/EUR",
    category: "Forex",
  },
  {
    name: "British Pound (GBP)",
    url: "https://open.er-api.com/v6/latest/GBP",
    category: "Forex",
  },
  {
    name: "Indian Rupee (INR)",
    url: "https://open.er-api.com/v6/latest/INR",
    category: "Forex",
  },
];

interface AddWidgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editWidget?: Widget | null;
}

export const AddWidgetModal = ({
  open,
  onOpenChange,
  editWidget,
}: AddWidgetModalProps) => {
  const { addWidget, updateWidget } = useDashboardStore();

  const [name, setName] = useState("");
  const [apiUrl, setApiUrl] = useState("");
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [displayMode, setDisplayMode] = useState<DisplayMode>("card");
  const [selectedFields, setSelectedFields] = useState<WidgetField[]>([]);

  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<ApiTestResult | null>(null);
  const [fieldSearch, setFieldSearch] = useState("");
  const [showArraysOnly, setShowArraysOnly] = useState(false);

  useEffect(() => {
    if (editWidget) {
      setName(editWidget.name);
      setApiUrl(editWidget.apiUrl);
      setRefreshInterval(editWidget.refreshInterval);
      setDisplayMode(editWidget.displayMode);
      setSelectedFields(editWidget.selectedFields);
      setTestResult({ success: true, fields: [] });
    } else {
      resetForm();
    }
  }, [editWidget, open]);

  const resetForm = () => {
    setName("");
    setApiUrl("");
    setRefreshInterval(30);
    setDisplayMode("card");
    setSelectedFields([]);
    setTestResult(null);
    setFieldSearch("");
    setShowArraysOnly(false);
  };

  const handleTest = async () => {
    if (!apiUrl) return;

    setIsTesting(true);
    const result = await testApiConnection(apiUrl);
    setTestResult(result);
    setIsTesting(false);
  };

  const handleAddField = (field: {
    path: string;
    type: string;
    preview: string;
  }) => {
    if (!selectedFields.find((f) => f.path === field.path)) {
      setSelectedFields([
        ...selectedFields,
        { path: field.path, label: field.path.split(".").pop() || field.path },
      ]);
    }
  };

  const handleRemoveField = (path: string) => {
    setSelectedFields(selectedFields.filter((f) => f.path !== path));
  };

  const handleSubmit = () => {
    if (!name || !apiUrl || selectedFields.length === 0) return;

    const widgetData = {
      name,
      apiUrl,
      refreshInterval,
      displayMode,
      selectedFields,
    };

    if (editWidget) {
      updateWidget(editWidget.id, widgetData);
    } else {
      addWidget(widgetData);
    }

    onOpenChange(false);
    resetForm();
  };

  const filteredFields = testResult?.fields?.filter((field) => {
    const matchesSearch = field.path
      .toLowerCase()
      .includes(fieldSearch.toLowerCase());
    const matchesArrayFilter = !showArraysOnly || field.type === "array";
    return matchesSearch && matchesArrayFilter;
  });

  const displayModes: { value: DisplayMode; label: string }[] = [
    { value: "card", label: "Card" },
    { value: "table", label: "Table" },
    { value: "chart", label: "Chart" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-2xl border-border/50 p-0">
        <DialogHeader className="border-b border-border/50 p-6">
          <DialogTitle className="text-xl font-semibold">
            {editWidget ? "Edit Widget" : "Add New Widget"}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Widget Name */}
            <div className="space-y-2">
              <Label htmlFor="widget-name">Widget Name</Label>
              <Input
                id="widget-name"
                placeholder="e.g., Bitcoin Price Tracker"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-secondary"
              />
            </div>

            {/* Sample APIs - Quick Select */}
            {!testResult?.success && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <Label className="text-sm">
                    Try these APIs (No API key needed)
                  </Label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_APIS.map((api) => (
                    <button
                      key={api.url}
                      onClick={() => {
                        setName(api.name);
                        setApiUrl(api.url);
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-sm transition-all hover:border-primary/50 hover:bg-secondary"
                    >
                      <Badge variant="secondary" className="text-[10px]">
                        {api.category}
                      </Badge>
                      {api.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* API URL */}
            <div className="space-y-2">
              <Label htmlFor="api-url">API URL</Label>
              <div className="flex gap-2">
                <Input
                  id="api-url"
                  placeholder="e.g., https://api.coinbase.com/v2/exchange-rates?currency=BTC"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="flex-1 bg-secondary"
                />
                <Button
                  onClick={handleTest}
                  disabled={!apiUrl || isTesting}
                  variant="secondary"
                  className="gap-2"
                >
                  {isTesting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Test"
                  )}
                </Button>
              </div>

              {/* Test Result */}
              {testResult && (
                <div
                  className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
                    testResult.success
                      ? "bg-success/10 text-success"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {testResult.success ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      API connection successful! {
                        testResult.fields?.length
                      }{" "}
                      top-level fields found.
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4" />
                      {testResult.error}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Refresh Interval */}
            <div className="space-y-2">
              <Label htmlFor="refresh">Refresh Interval (seconds)</Label>
              <Input
                id="refresh"
                type="number"
                min={5}
                max={3600}
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="w-32 bg-secondary"
              />
            </div>

            {/* Field Selection (only after successful test) */}
            {testResult?.success &&
              testResult.fields &&
              testResult.fields.length > 0 && (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Select Fields to Display</Label>
                      <div className="flex items-center gap-4">
                        <Label className="text-sm font-normal">
                          Display Mode
                        </Label>
                        <div className="flex gap-1">
                          {displayModes.map((mode) => (
                            <Button
                              key={mode.value}
                              size="sm"
                              variant={
                                displayMode === mode.value
                                  ? "default"
                                  : "secondary"
                              }
                              onClick={() => setDisplayMode(mode.value)}
                            >
                              {mode.label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Search & Filter */}
                    <div className="space-y-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          placeholder="Search fields..."
                          value={fieldSearch}
                          onChange={(e) => setFieldSearch(e.target.value)}
                          className="bg-secondary pl-9"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="arrays-only"
                          checked={showArraysOnly}
                          onCheckedChange={(checked) =>
                            setShowArraysOnly(checked as boolean)
                          }
                        />
                        <Label
                          htmlFor="arrays-only"
                          className="text-sm font-normal cursor-pointer"
                        >
                          Show arrays only (for table view)
                        </Label>
                      </div>
                    </div>

                    {/* Available Fields */}
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">
                        Available Fields
                      </Label>
                      <ScrollArea className="h-48 rounded-lg border border-border bg-secondary/50 p-2">
                        <div className="space-y-1">
                          {filteredFields?.map((field) => (
                            <button
                              key={field.path}
                              onClick={() => handleAddField(field)}
                              disabled={selectedFields.some(
                                (f) => f.path === field.path
                              )}
                              className="flex w-full items-center justify-between rounded-md p-2 text-left text-sm transition-colors hover:bg-muted disabled:opacity-50"
                            >
                              <div className="flex-1 min-w-0">
                                <code className="text-primary">
                                  {field.path}
                                </code>
                                <span className="ml-2 text-muted-foreground">
                                  {field.type} | {field.preview}
                                </span>
                              </div>
                              <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
                            </button>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>

                    {/* Selected Fields */}
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">
                        Selected Fields
                      </Label>
                      <div className="min-h-[60px] rounded-lg border border-border bg-secondary/50 p-2">
                        {selectedFields.length === 0 ? (
                          <p className="p-2 text-sm text-muted-foreground">
                            No fields selected. Click on fields above to add
                            them.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {selectedFields.map((field) => (
                              <Badge
                                key={field.path}
                                variant="secondary"
                                className="gap-1 pr-1"
                              >
                                {field.label}
                                <button
                                  onClick={() => handleRemoveField(field.path)}
                                  className="ml-1 rounded hover:bg-muted"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-border/50 p-6">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name || !apiUrl || selectedFields.length === 0}
          >
            {editWidget ? "Save Changes" : "Add Widget"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
