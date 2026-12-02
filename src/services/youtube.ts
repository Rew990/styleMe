// Google API: YouTube Data API v3, search.list.
// Docs: https://developers.google.com/youtube/v3/docs/search/list
// Each search costs 100 units of the free 10,000 units a day, so results are cached
// for a day (see features/wardrobe/tutorialsRepository.ts).

export type Video = {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
};

// Why a search failed. The view model turns each one into a message for the user.
export type YouTubeErrorKind = 'missingKey' | 'quota' | 'network' | 'unknown';

export class YouTubeError extends Error {
  constructor(public kind: YouTubeErrorKind, message?: string) {
    super(message ?? kind);
  }
}

const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

// The part of the search.list response that the app uses.
type SearchResponse = {
  items?: {
    id: { videoId?: string };
    snippet: {
      title: string;
      channelTitle: string;
      thumbnails: { medium?: { url: string }; default?: { url: string } };
    };
  }[];
  error?: { errors?: { reason?: string }[] };
};

// Keeps only real videos and the fields the screen needs.
export function parseVideos(body: SearchResponse): Video[] {
  return (body.items ?? [])
    .filter((it) => !!it.id.videoId)
    .map((it) => ({
      id: it.id.videoId as string,
      title: decodeEntities(it.snippet.title),
      channel: decodeEntities(it.snippet.channelTitle),
      thumbnail: it.snippet.thumbnails.medium?.url ?? it.snippet.thumbnails.default?.url ?? '',
    }));
}

// YouTube titles come HTML-escaped, e.g. "Tom &amp; Jerry".
export function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

// 403 with reason quotaExceeded or dailyLimitExceeded means the daily units are used up.
export function errorKindFor(status: number, body: SearchResponse): YouTubeErrorKind {
  const reason = body.error?.errors?.[0]?.reason ?? '';
  if (status === 403 && /quota|dailyLimit|rateLimit/i.test(reason)) return 'quota';
  if (status === 400 && /keyInvalid/i.test(reason)) return 'missingKey';
  return 'unknown';
}

export function videoUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export async function searchVideos(query: string, maxResults = 6): Promise<Video[]> {
  const key = process.env.EXPO_PUBLIC_YT_KEY;
  if (!key) throw new YouTubeError('missingKey');

  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    maxResults: String(maxResults),
    safeSearch: 'moderate',
    relevanceLanguage: 'en',
    q: query,
    key,
  });

  let response: Response;
  try {
    response = await fetch(`${SEARCH_URL}?${params.toString()}`);
  } catch {
    throw new YouTubeError('network');
  }

  const body = (await response.json().catch(() => ({}))) as SearchResponse;
  if (!response.ok) throw new YouTubeError(errorKindFor(response.status, body));
  return parseVideos(body);
}
