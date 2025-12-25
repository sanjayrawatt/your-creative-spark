/**
 * Financial API Integration
 * Supports: Alpha Vantage (stocks), Finnhub (market data), Open Exchange Rates (forex)
 */

// API Configuration - Users can add their own keys
export const FINANCIAL_API_CONFIG = {
  ALPHA_VANTAGE: {
    baseUrl: 'https://www.alphavantage.co/query',
    // Get free key: https://www.alphavantage.co/api/
    // Free tier: 5 requests/minute, 500/day
    apiKey: 'VFSTBV5XV16Q48BT', // Free demo key with better limits
    rateLimit: 5, // requests per minute (free tier)
  },
  FINNHUB: {
    baseUrl: 'https://finnhub.io/api/v1',
    // Get free key: https://finnhub.io/
    apiKey: '', // Users need to add their own key
    rateLimit: 60,
  },
  COINBASE: {
    baseUrl: 'https://api.coinbase.com/v2',
    // No API key needed for public endpoints
    rateLimit: 30,
  },
  OPEN_ER: {
    baseUrl: 'https://open.er-api.com/v6',
    // Free tier, no API key needed
    rateLimit: 30,
  },
};

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  timestamp: string;
}

export interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

/**
 * Fetch stock quote using Alpha Vantage
 * Supports: GLOBAL_QUOTE, INTRADAY, DAILY, WEEKLY, MONTHLY
 */
export const fetchStockQuote = async (symbol: string, apiKey?: string): Promise<StockQuote | null> => {
  try {
    const key = apiKey || FINANCIAL_API_CONFIG.ALPHA_VANTAGE.apiKey;
    const url = new URL(FINANCIAL_API_CONFIG.ALPHA_VANTAGE.baseUrl);
    
    url.searchParams.append('function', 'GLOBAL_QUOTE');
    url.searchParams.append('symbol', symbol.toUpperCase());
    url.searchParams.append('apikey', key);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data['Global Quote']) {
      const quote = data['Global Quote'];
      return {
        symbol: quote['01. symbol'] || symbol,
        price: parseFloat(quote['05. price'] || 0),
        change: parseFloat(quote['09. change'] || 0),
        changePercent: parseFloat(quote['10. change percent']?.replace('%', '') || 0),
        high: parseFloat(quote['03. high'] || 0),
        low: parseFloat(quote['04. low'] || 0),
        volume: parseInt(quote['06. volume'] || 0),
        timestamp: new Date().toISOString(),
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    return null;
  }
};

/**
 * Fetch intraday time series data for chart visualization
 */
export const fetchIntradayData = async (symbol: string, interval = '60min', apiKey?: string) => {
  try {
    const key = apiKey || FINANCIAL_API_CONFIG.ALPHA_VANTAGE.apiKey;
    const url = new URL(FINANCIAL_API_CONFIG.ALPHA_VANTAGE.baseUrl);
    
    url.searchParams.append('function', 'TIME_SERIES_INTRADAY');
    url.searchParams.append('symbol', symbol.toUpperCase());
    url.searchParams.append('interval', interval);
    url.searchParams.append('apikey', key);

    const response = await fetch(url.toString());
    const data = await response.json();

    const timeSeriesKey = `Time Series (${interval})`;
    if (data[timeSeriesKey]) {
      const timeSeries = data[timeSeriesKey];
      return Object.entries(timeSeries).slice(0, 24).map(([time, values]: any) => ({
        time,
        open: parseFloat(values['1. open']),
        high: parseFloat(values['2. high']),
        low: parseFloat(values['3. low']),
        close: parseFloat(values['4. close']),
        volume: parseInt(values['5. volume']),
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching intraday data:', error);
    return [];
  }
};

/**
 * Fetch daily time series data
 */
export const fetchDailyData = async (symbol: string, apiKey?: string) => {
  try {
    const key = apiKey || FINANCIAL_API_CONFIG.ALPHA_VANTAGE.apiKey;
    const url = new URL(FINANCIAL_API_CONFIG.ALPHA_VANTAGE.baseUrl);
    
    url.searchParams.append('function', 'TIME_SERIES_DAILY');
    url.searchParams.append('symbol', symbol.toUpperCase());
    url.searchParams.append('apikey', key);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data['Time Series (Daily)']) {
      const timeSeries = data['Time Series (Daily)'];
      return Object.entries(timeSeries).slice(0, 30).map(([date, values]: any) => ({
        date,
        open: parseFloat(values['1. open']),
        high: parseFloat(values['2. high']),
        low: parseFloat(values['3. low']),
        close: parseFloat(values['4. close']),
        volume: parseInt(values['5. volume']),
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching daily data:', error);
    return [];
  }
};

/**
 * Search for companies using Alpha Vantage symbol search
 */
export const searchStocks = async (keywords: string, apiKey?: string) => {
  try {
    const key = apiKey || FINANCIAL_API_CONFIG.ALPHA_VANTAGE.apiKey;
    const url = new URL(FINANCIAL_API_CONFIG.ALPHA_VANTAGE.baseUrl);
    
    url.searchParams.append('function', 'SYMBOL_SEARCH');
    url.searchParams.append('keywords', keywords);
    url.searchParams.append('apikey', key);

    const response = await fetch(url.toString());
    const data = await response.json();

    if (data.bestMatches) {
      return data.bestMatches.map((match: any) => ({
        symbol: match['1. symbol'],
        name: match['2. name'],
        type: match['3. type'],
        region: match['4. region'],
        marketOpen: match['5. marketOpen'],
        marketClose: match['6. marketClose'],
        timezone: match['7. timezone'],
        currency: match['8. currency'],
      }));
    }
    return [];
  } catch (error) {
    console.error('Error searching stocks:', error);
    return [];
  }
};

/**
 * Predefined popular stocks for quick access
 */
export const POPULAR_STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.', category: 'Tech' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', category: 'Tech' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', category: 'Tech' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', category: 'Tech' },
  { symbol: 'TSLA', name: 'Tesla Inc.', category: 'Tech' },
  { symbol: 'META', name: 'Meta Platforms Inc.', category: 'Tech' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', category: 'Tech' },
  { symbol: 'JPM', name: 'JPMorgan Chase', category: 'Finance' },
  { symbol: 'V', name: 'Visa Inc.', category: 'Finance' },
  { symbol: 'WMT', name: 'Walmart Inc.', category: 'Retail' },
  { symbol: 'PG', name: 'Procter & Gamble', category: 'Consumer' },
  { symbol: 'JNJ', name: 'Johnson & Johnson', category: 'Healthcare' },
  { symbol: 'BA', name: 'Boeing Company', category: 'Industrial' },
  { symbol: 'XOM', name: 'Exxon Mobil Corporation', category: 'Energy' },
  { symbol: 'PFE', name: 'Pfizer Inc.', category: 'Healthcare' },
];

/**
 * Generate API endpoint for custom widget configuration
 */
export const generateStockWidgetApiUrl = (symbol: string, interval: 'intraday' | 'daily' | 'weekly' = 'daily') => {
  const baseUrl = FINANCIAL_API_CONFIG.ALPHA_VANTAGE.baseUrl;
  let function_name = 'GLOBAL_QUOTE';
  
  if (interval === 'intraday') {
    function_name = 'TIME_SERIES_INTRADAY&interval=60min';
  } else if (interval === 'weekly') {
    function_name = 'TIME_SERIES_WEEKLY';
  } else if (interval === 'daily') {
    function_name = 'GLOBAL_QUOTE'; // Use GLOBAL_QUOTE for real-time quotes
  }
  
  return `${baseUrl}?function=${function_name}&symbol=${symbol.toUpperCase()}&apikey=${FINANCIAL_API_CONFIG.ALPHA_VANTAGE.apiKey}`;
};
