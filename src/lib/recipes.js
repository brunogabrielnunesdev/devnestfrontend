export const buttonStyles = {
  solid: 'border-[color:var(--tone-border)] bg-[color:var(--tone-solid)] text-[color:var(--tone-on-solid)] hover:brightness-110',
  glass: 'border-[color:var(--tone-border)] bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.04))] text-[color:var(--tone-text)] backdrop-blur-xl hover:bg-[linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.05))]',
  outline: 'border-[color:var(--tone-border)] bg-transparent text-[color:var(--tone-text)] hover:bg-[rgba(255,255,255,0.04)]',
  ghost: 'border-transparent bg-transparent text-[color:var(--tone-text)] hover:bg-[rgba(255,255,255,0.04)]',
  glow: 'border-[color:var(--tone-border)] bg-[color:var(--tone-solid-soft)] text-[color:var(--tone-text)] shadow-[var(--tone-glow)] hover:-translate-y-0.5',
}

export const inputStyles = {
  default: 'border-[var(--border-base)] bg-[var(--bg-4)]',
  glass: 'border-[var(--border-base)] bg-[rgba(255,255,255,0.04)] backdrop-blur-xl',
  elevated: 'border-[var(--border-soft)] bg-[var(--bg-3)] shadow-[var(--shadow-panel)]',
}

export const surfaceStyles = {
  panel: 'border border-[var(--border-base)] bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0.015))] shadow-[var(--shadow-panel)]',
  subtle: 'border border-[var(--border-soft)] bg-[rgba(255,255,255,0.025)]',
  glass: 'border border-[var(--border-base)] bg-[rgba(255,255,255,0.04)] backdrop-blur-xl shadow-[var(--shadow-panel)]',
  inset: 'border border-[var(--border-soft)] bg-[var(--surface-inset)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]',
}

export const tones = {
  white: {
    solid: '#ffffff',
    solidSoft: 'rgba(255,255,255,0.09)',
    text: '#ffffff',
    border: 'rgba(255,255,255,0.12)',
    onSolid: '#050505',
    glow: '0 0 0 1px rgba(255,255,255,0.12), 0 0 20px rgba(255,255,255,0.08)',
  },
  blue: {
    solid: '#3b82f6',
    solidSoft: 'rgba(59,130,246,0.14)',
    text: '#dbeafe',
    border: 'rgba(96,165,250,0.24)',
    onSolid: '#eff6ff',
    glow: '0 0 0 1px rgba(96,165,250,0.16), 0 0 24px rgba(37,99,235,0.16)',
  },
  green: {
    solid: '#10b981',
    solidSoft: 'rgba(16,185,129,0.14)',
    text: '#d1fae5',
    border: 'rgba(52,211,153,0.24)',
    onSolid: '#ecfdf5',
    glow: '0 0 0 1px rgba(52,211,153,0.16), 0 0 24px rgba(16,185,129,0.16)',
  },
  destructive: {
    solid: '#ef4444',
    solidSoft: 'rgba(239,68,68,0.14)',
    text: '#fee2e2',
    border: 'rgba(248,113,113,0.24)',
    onSolid: '#fff5f5',
    glow: '0 0 0 1px rgba(248,113,113,0.16), 0 0 24px rgba(239,68,68,0.14)',
  },
}

export function toneVars(tone = 'white') {
  const item = tones[tone] ?? tones.white

  return {
    '--tone-solid': item.solid,
    '--tone-solid-soft': item.solidSoft,
    '--tone-text': item.text,
    '--tone-border': item.border,
    '--tone-on-solid': item.onSolid,
    '--tone-glow': item.glow,
  }
}

export function getRecipe(variant = 'secondary') {
  const recipes = {
    default: { surface: surfaceStyles.subtle },
    primary: { surface: `${surfaceStyles.panel} border-[rgba(96,165,250,0.18)]` },
    secondary: { surface: surfaceStyles.panel },
    glass: { surface: surfaceStyles.glass },
    success: { surface: `${surfaceStyles.subtle} border-[rgba(52,211,153,0.2)] bg-[rgba(16,185,129,0.07)]` },
    destructive: { surface: `${surfaceStyles.subtle} border-[rgba(248,113,113,0.2)] bg-[rgba(239,68,68,0.07)]` },
  }

  return recipes[variant] ?? recipes.secondary
}
