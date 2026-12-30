function parseHttpUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

export function isDirectVideoUrl(value) {
  const url = parseHttpUrl(value);
  return Boolean(url && /\.(mp4|webm|ogg|mov)$/i.test(url.pathname));
}

export function getEmbedUrl(value, { autoplay = false, muted = true } = {}) {
  const url = parseHttpUrl(value);
  if (!url) return '';

  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const videoId = host === 'youtu.be'
      ? url.pathname.split('/').filter(Boolean)[0]
      : url.pathname.startsWith('/embed/')
        ? url.pathname.split('/')[2]
        : url.searchParams.get('v');
    if (!videoId || !/^[\w-]+$/.test(videoId)) return '';
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      mute: muted ? '1' : '0',
      playsinline: '1',
      rel: '0',
    });
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
  }

  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) {
    const videoId = url.pathname.match(/\/video\/(\d+)/)?.[1];
    return videoId
      ? `https://www.tiktok.com/player/v1/${videoId}?autoplay=${autoplay ? '1' : '0'}`
      : '';
  }

  if (host === 'instagram.com' || host.endsWith('.instagram.com')) {
    const match = url.pathname.match(/\/(p|reel|tv)\/([^/]+)/);
    return match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed/` : '';
  }

  return '';
}
