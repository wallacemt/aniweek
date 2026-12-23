import { Season } from '@aniweek/shared'

// Usado pelo hero das telas de auth e pelo calendário (M6 — troca/importa
// estação). Promovido de features/auth/lib pra cá quando um 2º feature
// passou a precisar do mesmo rótulo.
export const seasonMeta: Record<Season, { emoji: string }> = {
  [Season.WINTER]: { emoji: '❄️' },
  [Season.SPRING]: { emoji: '🌸' },
  [Season.SUMMER]: { emoji: '☀️' },
  [Season.FALL]: { emoji: '🍂' },
}
