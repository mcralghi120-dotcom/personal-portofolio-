function parseHttpUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

export function getSafeExternalUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (/^(mailto|tel):/i.test(trimmed)) return trimmed;
  return parseHttpUrl(trimmed)?.toString() || '';
}

export function isDirectVideoUrl(value) {
  const url = parseHttpUrl(value);
  return Boolean(url && /\.(mp4|webm|ogg|mov)$/i.test(url.pathname));
}

function getYouTubeVideoId(value) {
  const url = parseHttpUrl(value);
  if (!url) return '';

  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || '';
  if (host !== 'youtube.com' && !host.endsWith('.youtube.com')) return '';

  const videoId = url.pathname.startsWith('/embed/')
    ? url.pathname.split('/')[2]
    : /^\/(shorts|live)\//.test(url.pathname)
      ? url.pathname.split('/')[2]
      : url.searchParams.get('v');
  return videoId && /^[\w-]+$/.test(videoId) ? videoId : '';
}

export function getYouTubeThumbnail(value) {
  const videoId = getYouTubeVideoId(value);
  return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '';
}

export function getMediaAspectRatio(value, override = 'auto') {
  const ratios = {
    '16:9': '16 / 9',
    '9:16': '9 / 16',
    '4:3': '4 / 3',
    '1:1': '1 / 1',
  };
  if (ratios[override]) return ratios[override];

  const url = parseHttpUrl(value);
  const host = url?.hostname.replace(/^www\./, '') || '';
  if ((host === 'tiktok.com' || host.endsWith('.tiktok.com'))
    || (host === 'instagram.com' && /\/(reel|stories)\//.test(url.pathname))
    || ((host === 'youtube.com' || host.endsWith('.youtube.com')) && /^\/shorts\//.test(url.pathname))) {
    return ratios['9:16'];
  }
  return ratios['16:9'];
}

export function getEmbedUrl(value, { autoplay = false, muted = true } = {}) {
  const url = parseHttpUrl(value);
  if (!url) return '';

  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com')) {
    const videoId = getYouTubeVideoId(value);
    if (!videoId) return '';
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      mute: muted ? '1' : '0',
      playsinline: '1',
      controls: '1',
      rel: '0',
    });
    if (autoplay) {
      params.set('loop', '1');
      params.set('playlist', videoId);
    }
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
  }

  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    const videoId = url.pathname.match(/\/video\/(\d+)/)?.[1];
    return videoId
      ? `https://www.tiktok.com/player/v1/${videoId}?autoplay=${autoplay ? '1' : '0'}&muted=${muted ? '1' : '0'}&loop=${autoplay ? '1' : '0'}`
      : '';
  }

  if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
    const match = url.pathname.match(/\/(p|reel|tv)\/([^/]+)/);
    return match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed/` : '';
  }

  return '';
}
