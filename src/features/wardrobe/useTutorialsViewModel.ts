import { useCallback, useEffect, useState } from 'react';
import { ClothingItem } from '../../models/ClothingItem';
import { Video, YouTubeError } from '../../services/youtube';
import { buildTutorialQuery, TutorialKind } from './tutorials';
import { getTutorials } from './repository';

export type TutorialStatus = 'loading' | 'ready' | 'empty' | 'error';

// The message shown for each kind of failure.
export function tutorialErrorMessage(error: unknown): string {
  if (error instanceof YouTubeError) {
    if (error.kind === 'missingKey') return 'Tutorials are not set up yet (missing YouTube API key).';
    if (error.kind === 'quota') return 'YouTube daily limit reached. Try again tomorrow.';
    if (error.kind === 'network') return 'No internet connection. Check it and try again.';
  }
  return 'Could not load tutorials. Try again.';
}

export function useTutorialsViewModel(item: ClothingItem | null) {
  const [kind, setKind] = useState<TutorialKind>('style');
  const [videos, setVideos] = useState<Video[]>([]);
  const [status, setStatus] = useState<TutorialStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  // Depend on the search text, not the item object, so "I wore it today" does not reload.
  const query = item ? buildTutorialQuery(item, kind) : null;

  const load = useCallback(async () => {
    if (!query) return;
    setStatus('loading');
    setError(null);
    try {
      const found = await getTutorials(query);
      setVideos(found);
      setStatus(found.length > 0 ? 'ready' : 'empty');
    } catch (e) {
      setVideos([]);
      setError(tutorialErrorMessage(e));
      setStatus('error');
    }
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  return { kind, setKind, videos, status, error, retry: load };
}
