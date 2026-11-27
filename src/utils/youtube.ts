export interface ParsedYouTubeVideo {
  valid: boolean;
  videoId: string | null;
  embedUrl: string | null;
  watchUrl: string | null;
}

export const DEFAULT_INSTITUTIONAL_SHORT_URL = 'https://l1nk.dev/6u91hnl';
export const DEFAULT_INSTITUTIONAL_VIDEO_URL = 'https://www.youtube.com/watch?v=oDgXh1Hehvw';
export const DEFAULT_HIMNO_SHORT_URL = 'https://acesse.one/93tmmqq';
export const DEFAULT_HIMNO_VIDEO_URL = 'https://www.youtube.com/watch?v=KD5wULG4PcY';

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

const KNOWN_SHORTLINKS: Record<string, string> = {
  'l1nk.dev/6u91hnl': 'oDgXh1Hehvw',
  'acesse.one/93tmmqq': 'KD5wULG4PcY',
};

export function parseYouTubeUrl(rawInput: string): ParsedYouTubeVideo {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, videoId: null, embedUrl: null, watchUrl: null };
  }

  let videoId: string | null = null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    videoId = trimmed;
  } else {
    try {
      const normalized = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
      const url = new URL(normalized);
      const host = url.hostname.replace(/^www\./, '').toLowerCase();
      const shortKey = `${host}${url.pathname.replace(/\/+$/, '')}`;

      if (KNOWN_SHORTLINKS[shortKey]) {
        videoId = KNOWN_SHORTLINKS[shortKey];
      } else if (host === 'youtu.be') {
        const candidate = url.pathname.split('/').filter(Boolean)[0] || '';
        if (YOUTUBE_ID_REGEX.test(candidate)) {
          videoId = candidate;
        }
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        const vParam = url.searchParams.get('v');
        if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
          videoId = vParam;
        } else {
          const parts = url.pathname.split('/').filter(Boolean);
          if (
            parts.length >= 2 &&
            (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')
          ) {
            if (YOUTUBE_ID_REGEX.test(parts[1])) {
              videoId = parts[1];
            }
          }
        }
      } else if (host.endsWith('google.com')) {
        const vidMatch = `${url.search}${url.hash}`.match(/vid:([a-zA-Z0-9_-]{11})/);
        if (vidMatch && YOUTUBE_ID_REGEX.test(vidMatch[1])) {
          videoId = vidMatch[1];
        }
      }
    } catch {
      videoId = null;
    }
  }

  if (!videoId) {
    return { valid: false, videoId: null, embedUrl: null, watchUrl: null };
  }

  return {
    valid: true,
    videoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}
