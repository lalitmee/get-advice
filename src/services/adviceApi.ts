import { CURATED_ADVICE } from '../data/curatedAdvice';
import { AdviceCategory, AdviceSlip } from '../types/advice';

const BASE_URL = 'https://api.adviceslip.com';
const DAILY_CACHE_KEY = 'get-advice:daily:v2';
const MAX_SLIP_ID = 224;

interface RawSlip {
  id?: number | string;
  slip_id?: number | string;
  advice: string;
}

interface DailyCacheEntry {
  date: string;
  slip: AdviceSlip;
}

function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDateHash(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function normalizeSlip(raw: RawSlip): AdviceSlip {
  return {
    id: Number(raw.id ?? raw.slip_id ?? Date.now()),
    advice: raw.advice,
    source: 'adviceslip',
  };
}

function pickRandomCurated(category: AdviceCategory = 'all', excludeId?: number): AdviceSlip {
  const pool =
    category === 'all'
      ? CURATED_ADVICE
      : CURATED_ADVICE.filter(item => item.category === category);
  const candidates = excludeId ? pool.filter(item => item.id !== excludeId) : pool;
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(Math.random() * list.length)];
}

export async function fetchRandomAdvice(
  signal?: AbortSignal,
  category: AdviceCategory = 'all',
  excludeId?: number
): Promise<AdviceSlip> {
  if (category !== 'all') {
    return pickRandomCurated(category, excludeId);
  }

  // Blend curated library (~50%) with AdviceSlip API (~50%), falling back to curated offline
  if (Math.random() < 0.5) {
    return pickRandomCurated('all', excludeId);
  }

  try {
    const response = await fetch(`${BASE_URL}/advice?t=${Date.now()}`, { signal });
    if (!response.ok) {
      return pickRandomCurated('all', excludeId);
    }
    const data = (await response.json()) as { slip?: RawSlip };
    if (!data.slip?.advice) {
      return pickRandomCurated('all', excludeId);
    }
    return normalizeSlip(data.slip);
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    return pickRandomCurated('all', excludeId);
  }
}

export async function fetchDailyAdvice(
  signal?: AbortSignal
): Promise<{ slip: AdviceSlip; dateKey: string }> {
  const dateKey = getTodayKey();

  try {
    const cachedRaw = localStorage.getItem(DAILY_CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as DailyCacheEntry;
      if (cached.date === dateKey && cached.slip?.advice) {
        return { slip: cached.slip, dateKey };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const hash = getDateHash(dateKey);
  let slip: AdviceSlip | null = null;

  // Alternate between curated library and AdviceSlip API by day
  if (hash % 2 === 0) {
    slip = CURATED_ADVICE[hash % CURATED_ADVICE.length];
  } else {
    try {
      const dailyId = (hash % MAX_SLIP_ID) + 1;
      const response = await fetch(`${BASE_URL}/advice/${dailyId}`, { signal });
      if (response.ok) {
        const data = (await response.json()) as { slip?: RawSlip };
        if (data.slip?.advice) {
          slip = normalizeSlip(data.slip);
        }
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
    }
  }

  if (!slip) {
    slip = CURATED_ADVICE[hash % CURATED_ADVICE.length];
  }

  try {
    const entry: DailyCacheEntry = { date: dateKey, slip };
    localStorage.setItem(DAILY_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage write errors
  }

  return { slip, dateKey };
}

export async function searchAdvice(
  query: string,
  signal?: AbortSignal
): Promise<{ slips: AdviceSlip[]; message: string }> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { slips: [], message: '' };
  }

  const lower = trimmed.toLowerCase();
  const curatedMatches = CURATED_ADVICE.filter(
    item =>
      item.advice.toLowerCase().includes(lower) ||
      item.category?.toLowerCase().includes(lower)
  );

  let apiMatches: AdviceSlip[] = [];
  let apiMessage = '';

  try {
    const response = await fetch(
      `${BASE_URL}/advice/search/${encodeURIComponent(trimmed)}`,
      { signal }
    );
    if (response.ok) {
      const data = (await response.json()) as {
        slips?: RawSlip[];
        message?: { text?: string };
      };
      apiMatches = (data.slips ?? []).map(normalizeSlip);
      apiMessage = data.message?.text ?? '';
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    // Offline or API error: still return curated matches
  }

  const combined = [...curatedMatches, ...apiMatches];
  const seen = new Set<number>();
  const unique = combined.filter(item => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });

  return {
    slips: unique,
    message: unique.length === 0 ? apiMessage || 'No advice slips found for that query.' : '',
  };
}
