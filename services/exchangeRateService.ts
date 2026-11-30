// Free exchange rates from exchangerate-api.com's open endpoint. No API key required.
// https://www.exchangerate-api.com/docs/free

export interface ExchangeRate {
  code: string;
  name: string;
  symbol: string;
  rate: number;
  change?: number;
}

export interface ExchangeRateData {
  base: string;
  date: string;
  rates: ExchangeRate[];
  lastUpdated: Date;
}

interface RateResponse {
  result: string;
  time_last_update_unix: number;
  time_last_update_utc: string;
  base_code: string;
  rates: Record<string, number>;
}

const BASE_URL = 'https://open.er-api.com/v6/latest';
const CACHE_MS = 60 * 60 * 1000;

const COMMON_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
];

const cache = new Map<string, { data: RateResponse; at: number }>();

const getRates = async (base: string): Promise<RateResponse> => {
  const cached = cache.get(base);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;

  const response = await fetch(`${BASE_URL}/${encodeURIComponent(base)}`);
  if (!response.ok) throw new Error(`Exchange-rate request failed (${response.status})`);

  const data: RateResponse = await response.json();
  if (data.result !== 'success' || !data.rates) {
    throw new Error('Exchange-rate service returned an unexpected response');
  }

  cache.set(base, { data, at: Date.now() });
  return data;
};

export const fetchExchangeRates = async (): Promise<ExchangeRateData> => {
  const data = await getRates('GHS');

  return {
    base: 'GHS',
    date: data.time_last_update_utc,
    rates: COMMON_CURRENCIES.map(currency => ({
      code: currency.code,
      name: currency.name,
      symbol: currency.symbol,
      rate: data.rates[currency.code] || 0,
    })).filter(rate => rate.rate > 0),
    lastUpdated: new Date(data.time_last_update_unix * 1000),
  };
};

export const convertCurrency = async (
  amount: number,
  from: string,
  to: string
): Promise<number> => {
  const source = from.toUpperCase();
  const target = to.toUpperCase();
  if (source === target) return amount;

  const data = await getRates(source);
  const rate = data.rates[target];
  if (!rate) throw new Error(`No exchange rate available for ${target}`);
  return amount * rate;
};

export const formatCurrency = (amount: number, code: string): string => {
  const currency = COMMON_CURRENCIES.find(c => c.code === code);
  const symbol = code === 'GHS' ? '₵' : currency?.symbol || code;

  return `${symbol}${amount.toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })}`;
};
