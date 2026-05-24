import { useState } from 'react'

function isSafeImageUrl(coverImageUrl) {
  if (!coverImageUrl) return false

  try {
    const url = new URL(coverImageUrl)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function CourseCover({ coverImageUrl, title, compact = false }) {
  const [failed, setFailed] = useState(false)
  const canRenderImage = isSafeImageUrl(coverImageUrl) && !failed

  return (
    <div className={`overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-base)] bg-[rgba(255,255,255,0.04)] ${compact ? 'h-36' : 'h-64'}`}>
      {canRenderImage ? (
        <img
          src={coverImageUrl}
          alt={`Capa do curso ${title || 'sem titulo'}`}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center px-4 text-center text-sm text-[var(--text-muted)]">
          Sem imagem de capa
        </div>
      )}
    </div>
  )
}
