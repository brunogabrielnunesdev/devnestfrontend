const WATCH_STATE_STORAGE_KEY = 'devnest_watch_lesson_state'

function readStore() {
  if (typeof window === 'undefined') {
    return {}
  }

  try {
    const rawValue = window.localStorage.getItem(WATCH_STATE_STORAGE_KEY)
    if (!rawValue) {
      return {}
    }

    const parsedValue = JSON.parse(rawValue)
    return parsedValue && typeof parsedValue === 'object' ? parsedValue : {}
  } catch {
    return {}
  }
}

function writeStore(store) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(WATCH_STATE_STORAGE_KEY, JSON.stringify(store))
}

function getLessonEntry(store, lessonId) {
  return store[lessonId] && typeof store[lessonId] === 'object' ? store[lessonId] : {}
}

export function getWatchLessonLocalState(lessonId) {
  const store = readStore()
  const entry = getLessonEntry(store, lessonId)

  return {
    completed: Boolean(entry.completed),
    notes: typeof entry.notes === 'string' ? entry.notes : '',
    notesUpdatedAt: entry.notesUpdatedAt ?? null,
  }
}

export function saveWatchLessonCompletion(lessonId, completed) {
  const store = readStore()
  const entry = getLessonEntry(store, lessonId)

  writeStore({
    ...store,
    [lessonId]: {
      ...entry,
      completed: Boolean(completed),
    },
  })
}

export function saveWatchLessonNotes(lessonId, notes) {
  const store = readStore()
  const entry = getLessonEntry(store, lessonId)

  writeStore({
    ...store,
    [lessonId]: {
      ...entry,
      notes,
      notesUpdatedAt: new Date().toISOString(),
    },
  })
}

export function getMockLessonMaterials(lesson) {
  if (!lesson) {
    return []
  }

  const materials = []

  if (lesson.videoUrl) {
    materials.push({
      id: 'video-link',
      title: 'Link do vídeo da aula',
      description: 'Acesso direto à mídia principal da aula.',
      type: 'Link',
      url: lesson.videoUrl,
    })
  }

  if (lesson.content) {
    materials.push({
      id: 'lesson-content',
      title: 'Conteúdo textual da aula',
      description: 'Use o conteúdo desta aula como material de apoio e revisão.',
      type: 'Conteúdo',
      url: null,
    })
  }

  return materials
}
