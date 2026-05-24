function parseVideoUrl(videoUrl) {
  if (!videoUrl || typeof videoUrl !== 'string') return null

  try {
    const url = new URL(videoUrl.trim())
    if (!['http:', 'https:'].includes(url.protocol)) return null
    return url
  } catch {
    return null
  }
}

export function getVideoEmbedType(videoUrl) {
  const url = parseVideoUrl(videoUrl)
  if (!url) return null

  const host = url.hostname.replace(/^www\./, '').toLowerCase()

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    return 'youtube'
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    return 'vimeo'
  }

  if (url.pathname.toLowerCase().endsWith('.mp4')) {
    return 'mp4'
  }

  return null
}

export function getVideoEmbedUrl(videoUrl) {
  const url = parseVideoUrl(videoUrl)
  if (!url) return null

  const host = url.hostname.replace(/^www\./, '').toLowerCase()

  if (host === 'youtu.be') {
    const videoId = url.pathname.split('/').filter(Boolean)[0]
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null
  }

  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const pathParts = url.pathname.split('/').filter(Boolean)
    const videoId = url.searchParams.get('v') || (pathParts[0] === 'embed' || pathParts[0] === 'shorts' ? pathParts[1] : null)
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null
  }

  if (host === 'vimeo.com') {
    const videoId = url.pathname.split('/').filter(Boolean)[0]
    return videoId ? `https://player.vimeo.com/video/${videoId}` : null
  }

  if (host === 'player.vimeo.com') {
    const pathParts = url.pathname.split('/').filter(Boolean)
    const videoId = pathParts[0] === 'video' ? pathParts[1] : null
    return videoId ? `https://player.vimeo.com/video/${videoId}` : null
  }

  if (url.pathname.toLowerCase().endsWith('.mp4')) {
    return url.toString()
  }

  return null
}
