import { describe, expect, it } from '@jest/globals';
import { decodeEntities, errorKindFor, parseVideos } from '../../../services/youtube';
import { tutorialErrorMessage } from '../useTutorialsViewModel';
import { YouTubeError } from '../../../services/youtube';

describe('parseVideos', () => {
  it('keeps videos and skips channels or playlists', () => {
    const body = {
      items: [
        { id: { videoId: 'abc' }, snippet: { title: 'Style &amp; go', channelTitle: 'Ana', thumbnails: { medium: { url: 'm.jpg' } } } },
        { id: {}, snippet: { title: 'A channel', channelTitle: 'Ana', thumbnails: {} } },
      ],
    };
    expect(parseVideos(body)).toEqual([{ id: 'abc', title: 'Style & go', channel: 'Ana', thumbnail: 'm.jpg' }]);
  });

  it('returns an empty list when YouTube finds nothing', () => {
    expect(parseVideos({})).toEqual([]);
  });
});

describe('errorKindFor', () => {
  it('spots a used-up daily quota', () => {
    expect(errorKindFor(403, { error: { errors: [{ reason: 'quotaExceeded' }] } })).toBe('quota');
  });

  it('spots a wrong API key', () => {
    expect(errorKindFor(400, { error: { errors: [{ reason: 'keyInvalid' }] } })).toBe('missingKey');
  });
});

describe('tutorialErrorMessage', () => {
  it('tells the user when they are offline', () => {
    expect(tutorialErrorMessage(new YouTubeError('network'))).toMatch(/internet/);
  });

  it('falls back to a general message', () => {
    expect(tutorialErrorMessage(new Error('boom'))).toBe('Could not load tutorials. Try again.');
  });
});

it('decodes the HTML entities YouTube uses in titles', () => {
  expect(decodeEntities('&quot;Fall&quot; &#39;26 looks')).toBe('"Fall" \'26 looks');
});
