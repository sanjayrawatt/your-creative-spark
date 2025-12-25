export interface ApiTestResult {
  success: boolean;
  data?: Record<string, unknown>;
  fields?: { path: string; type: string; preview: string }[];
  error?: string;
}

const flattenObject = (
  obj: Record<string, unknown>,
  prefix = '',
  result: { path: string; type: string; preview: string }[] = []
): { path: string; type: string; preview: string }[] => {
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    const path = prefix ? `${prefix}.${key}` : key;
    
    if (value === null || value === undefined) {
      result.push({ path, type: 'null', preview: 'null' });
    } else if (Array.isArray(value)) {
      result.push({ path, type: 'array', preview: `[${value.length} items]` });
      if (value.length > 0 && typeof value[0] === 'object' && value[0] !== null) {
        flattenObject(value[0] as Record<string, unknown>, `${path}[0]`, result);
      }
    } else if (typeof value === 'object') {
      flattenObject(value as Record<string, unknown>, path, result);
    } else {
      const preview = String(value).substring(0, 30);
      result.push({ path, type: typeof value, preview });
    }
  }
  return result;
};

export const testApiConnection = async (url: string): Promise<ApiTestResult> => {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`
      };
    }
    
    const data = await response.json();
    const fields = flattenObject(data);
    
    return {
      success: true,
      data,
      fields
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect to API'
    };
  }
};

export const getNestedValue = (obj: Record<string, unknown>, path: string): unknown => {
  const keys = path.replace(/\[(\d+)\]/g, '.$1').split('.');
  let result: unknown = obj;
  
  for (const key of keys) {
    if (result === null || result === undefined) return undefined;
    result = (result as Record<string, unknown>)[key];
  }
  
  return result;
};

export const fetchWidgetData = async (url: string): Promise<{
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
}> => {
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      return {
        success: false,
        error: `HTTP ${response.status}: ${response.statusText}`
      };
    }
    
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch data'
    };
  }
};
