import { landingCopy } from './copy'

const art = import.meta.glob<string>('../../assets/landing/**/*.webp', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

export function landingArt(file: string) {
  return art[`../../assets/landing/${file}.webp`]
}

const dayIds = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom', 'extra'] as const
// Getters, não valores: este módulo avalia uma vez só, e um texto lido aqui
// ficaria preso no idioma do primeiro carregamento. Lido no render, o getter
// passa pelo locale reativo do vue-i18n e acompanha a troca de idioma.
export const weekdays = dayIds.map((id, index) => {
  const text = () => landingCopy.week.days[index] ?? landingCopy.week.days[7]
  return {
    id,
    get label() { return text()[0] },
    get short() { return text()[1] },
    weekday: index === 7 ? -1 : (index + 1) % 7,
  }
})

export const statuses = ['planejado', 'assistindo', 'completo', 'pausado', 'abandonado'].map(
  (id, index) => ({ id, get label() { return landingCopy.how.statuses[index] } }),
)

export const sticker = (index: number) => landingArt(stickerName(index))

const sizes: Record<string, readonly [number, number]> = {
  'avatars/avatar-01': [72, 72],
  'avatars/avatar-02': [72, 72],
  'avatars/avatar-03': [72, 72],
  'avatars/avatar-04': [72, 72],
  'avatars/avatar-05': [72, 72],
  'avatars/avatar-06': [72, 72],
  'avatars/avatar-07': [72, 72],
  'avatars/avatar-08': [72, 72],
  'badges/badge-100-episodes': [112, 112],
  'badges/badge-first-season': [112, 112],
  'badges/badge-museum-10': [112, 112],
  'badges/badge-night-owl': [112, 112],
  'badges/badge-social-5': [112, 112],
  'badges/badge-streak-7': [112, 112],
  'cta-bg-small': [800, 375],
  'cta-bg': [1600, 750],
  'divider-1': [1440, 209],
  'divider-2': [1339, 220],
  'empty/followers': [144, 144],
  'empty/museum': [244, 244],
  'empty/notifications': [144, 144],
  'empty/search': [276, 276],
  'feature-calendar': [660, 495],
  'feature-museum': [600, 450],
  'feature-social': [700, 525],
  'feature-themes': [570, 428],
  'hero-bg-small': [700, 394],
  'hero-bg': [1400, 788],
  'hero-collage-small': [390, 293],
  'hero-collage': [778, 584],
  'mascot/back': [156, 190],
  'mascot/face-1': [100, 89],
  'mascot/face-2': [84, 100],
  'mascot/face-4': [85, 100],
  'mascot/face-5': [96, 100],
  'mascot/face-6': [100, 97],
  'mascot/front': [266, 309],
  'mascot/plan': [190, 133],
  'mascot/side': [164, 190],
  'mascot/sleep': [350, 277],
  'mascot/trophy': [330, 280],
  'mascot/watch': [350, 267],
  'mascot/wave': [300, 250],
  'og-image': [1200, 630],
  'seasons/fall': [1280, 720],
  'seasons/spring': [1280, 720],
  'seasons/summer': [1280, 720],
  'seasons/winter': [1280, 720],
  'step-1-search': [420, 420],
  'step-2-plan': [420, 420],
  'step-3-watch': [420, 420],
  'stickers/abandonado': [95, 100],
  'stickers/assistindo': [95, 100],
  'stickers/completo': [95, 100],
  'stickers/dom': [83, 96],
  'stickers/extra': [84, 96],
  'stickers/pausado': [95, 100],
  'stickers/planejado': [95, 100],
  'stickers/qua': [84, 96],
  'stickers/qui': [82, 96],
  'stickers/sab': [84, 96],
  'stickers/seg': [84, 96],
  'stickers/sex': [86, 96],
  'stickers/sticker-01': [117, 117],
  'stickers/sticker-02': [158, 168],
  'stickers/sticker-03': [168, 144],
  'stickers/sticker-04': [117, 103],
  'stickers/sticker-05': [107, 108],
  'stickers/sticker-06': [115, 117],
  'stickers/sticker-09': [117, 77],
  'stickers/sticker-10': [164, 168],
  'stickers/sticker-11': [92, 108],
  'stickers/sticker-12': [112, 117],
  'stickers/sticker-13': [161, 168],
  'stickers/sticker-14': [113, 117],
  'stickers/sticker-15': [168, 159],
  'stickers/sticker-17': [102, 108],
  'stickers/sticker-18': [168, 161],
  'stickers/sticker-19': [104, 108],
  'stickers/sticker-22': [168, 116],
  'stickers/sticker-23': [168, 140],
  'stickers/sticker-24': [168, 87],
  'stickers/ter': [85, 96],
  'textures/halftone': [300, 300],
  'textures/paper-grain': [192, 192],
  'textures/tape-strip': [384, 384],
  'textures/torn-edge': [384, 384],
}

export function artSize(file: string) {
  const size = sizes[file]
  return { width: size?.[0], height: size?.[1] }
}

export const stickerName = (index: number) => `stickers/sticker-${String(index).padStart(2, '0')}`
