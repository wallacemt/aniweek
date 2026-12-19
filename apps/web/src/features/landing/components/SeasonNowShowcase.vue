<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, watch } from 'vue'
import type { AnimeDto } from '@aniweek/shared'
import { discoverApi } from '../../discover/api'
import { useNearViewport } from '../composables/useNearViewport'
import { landingCopy } from '../copy'
import { artSize, landingArt, weekdays } from '../media'
import SeasonCarousel from './SeasonCarousel.vue'
import SeasonMetrics from './SeasonMetrics.vue'
import Dock from './ui/Dock.vue'
import DotPattern from './ui/DotPattern.vue'
import InteractiveGridPattern from './ui/InteractiveGridPattern.vue'

const copy = landingCopy.week
const pageSize = 8
const section = ref<HTMLElement>()
const board = ref<HTMLElement>()
const visible = useNearViewport(section, '160px 0px', true)
const selected = ref((new Date().getDay() + 6) % 7)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const isLoading = computed(() => status.value === 'loading')
const emptySeason = computed(() => status.value === 'ready' && !entries.value.length)
const entries = ref<AnimeDto[]>([])
const imageErrors = ref(new Set<number>())
const query = ref('')
const genre = ref('')
const type = ref('')
const order = ref<keyof typeof copy.orders>('score')
const view = ref<'collage' | 'list'>('collage')
const limit = ref(pageSize)
const carouselHint = ref<'new' | 'shown' | 'dismissed'>('new')
let pickedDay = false
let disposed = false

const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })
const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR')
function getWeekday(releaseDate: AnimeDto['releaseDate']) {
  // A data de estreia é civil. Meio-dia local evita deslocar o dia.
  const weekday = releaseDate ? new Date(`${releaseDate}T12:00:00`).getDay() : -1
  return Number.isNaN(weekday) ? -1 : weekday
}
const day = computed(() => weekdays[selected.value] ?? weekdays[0]!)
const grouped = computed(() => {
  const groups = new Map<number, AnimeDto[]>()
  for (const anime of entries.value) {
    const weekday = getWeekday(anime.releaseDate)
    const group = groups.get(weekday)
    if (group) group.push(anime)
    else groups.set(weekday, [anime])
  }
  return groups
})
const current = computed(() => grouped.value.get(day.value.weekday) ?? [])
const days = computed(() => weekdays.map((item) => ({ ...item, count: grouped.value.get(item.weekday)?.length ?? 0 })))
const stats = computed(() => {
  const genres = new Map<string, number>()
  const formats = new Set<string>()
  let ratings = 0
  let sum = 0
  for (const anime of entries.value) {
    if (anime.score !== null) {
      ratings++
      sum += anime.score
    }
    for (const item of new Set(anime.genres)) genres.set(item, (genres.get(item) ?? 0) + 1)
    if (anime.type) formats.add(anime.type)
  }
  const ranked = [...genres].sort(([a, countA], [b, countB]) => countB - countA || collator.compare(a, b))
  return {
    genres: Array.from(genres.keys()).sort(collator.compare),
    formats: [...formats].sort(collator.compare),
    average: ratings ? sum / ratings : null,
    common: ranked[0]?.[0] ?? '',
  }
})

const filtered = computed(() => {
  const term = normalize(query.value.trim())
  return current.value.filter((anime) =>
    normalize(anime.title).includes(term)
    && (!genre.value || anime.genres.includes(genre.value))
    && (!type.value || anime.type === type.value),
  ).sort((a, b) => {
    const key = order.value
    const ranking = key === 'title' ? 0 : (b[key] ?? -1) - (a[key] ?? -1)
    return ranking || collator.compare(a.title, b.title)
  })
})
const isFiltered = computed(() => Boolean(query.value.trim() || genre.value || type.value))
watch([selected, query, genre, type, order], () => { limit.value = pageSize }, { flush: 'sync' })
function clear() {
  query.value = ''
  genre.value = ''
  type.value = ''
  order.value = 'score'
  void nextTick(() => section.value?.querySelector('input')?.focus())
}
async function more() {
  const first = limit.value
  limit.value += pageSize
  await nextTick()
  section.value?.querySelector<HTMLElement>(`#anime-result-${first}`)?.focus()
}
function chooseDay(index: number) {
  pickedDay = true
  selected.value = index
}
async function loadSeason() {
  status.value = 'loading'
  try {
    const results = new Map<number, AnimeDto>()
    let number = 1
    // A faixa só aparece após a última página, para não publicar totais parciais.
    while (!disposed) {
      const page = await discoverApi.seasonNow(number, 'all')
      if (disposed) return
      for (const anime of page.data) results.set(anime.malId, anime)
      if (!page.hasNextPage) break
      if (page.currentPage !== number) throw new Error('Página inesperada')
      number++
    }
    if (disposed) return
    entries.value = [...results.values()]
    if (!pickedDay && !current.value.length) {
      const available = days.value.findIndex(({ count }) => count > 0)
      if (available !== -1) selected.value = available
    }
    status.value = 'ready'
  } catch {
    if (!disposed) status.value = 'error'
  }
}
function retrySeason() {
  board.value?.focus({ preventScroll: true })
  void loadSeason()
}
watch(visible, (near) => { if (near) void loadSeason() })
onScopeDispose(() => { disposed = true })
</script>

<template>
  <section id="temporada" ref="section" tabindex="-1" class="landing-section showcase" aria-labelledby="season-title">
    <div class="landing-shell">
      <header class="landing-section-head">
        <h2 class="lp-display" id="season-title">{{ copy.title }}</h2><p>{{ copy.deck }}</p>
      </header>
      <SeasonMetrics :status="status" :total="entries.length" :average="stats.average"
        :genres="stats.genres.length" :common="stats.common" :days="days.slice(0, 7)" />
      <Dock :model-value="selected" :counts="status === 'ready' ? days.map(({ count }) => count) : undefined" @update:model-value="chooseDay" />
      <div id="estreias-dia" ref="board" class="week-board" role="tabpanel" :aria-labelledby="`dia-${day.id}`" tabindex="0" :aria-busy="status === 'loading'">
        <DotPattern /><InteractiveGridPattern />
        <h3 class="board-tab lp-display">{{ day.label }}<template v-if="status === 'ready'"> · {{ copy.premieres(current.length) }}</template></h3>
        <p v-if="status === 'loading'" class="sr-only" role="status">{{ copy.loading }}</p>
        <div v-if="status === 'error' || emptySeason" class="week-empty">
          <img :src="landingArt('empty/search')" v-bind="artSize('empty/search')" alt="" loading="lazy" />
          <div><p role="status">{{ emptySeason ? copy.emptySeason : copy.failure }}</p>
            <button class="control" type="button" @click="retrySeason">{{ copy.retry }}</button>
          </div>
        </div>
        <template v-else>
          <div class="board-tools" :class="{ placeholder: isLoading }" :inert="isLoading">
            <label>{{ copy.search }}<input v-model="query" type="search" :placeholder="copy.placeholder" /></label>
            <label>{{ copy.sort }}
              <select v-model="order"><option v-for="(label, key) in copy.orders" :key="key" :value="key">{{ label }}</option></select>
            </label>
            <div class="view-toggle" role="group" :aria-label="copy.layout">
              <button v-for="(label, key) in { collage: copy.collage, list: copy.list }" :key="key" type="button"
                class="control" :aria-pressed="view === key" @click="view = key">{{ label }}</button>
            </div>
          </div>
          <fieldset class="filter-chips" :class="{ placeholder: isLoading }" :inert="isLoading">
            <legend>{{ copy.type }}</legend>
            <div class="filter-row" data-lenis-prevent>
              <button type="button" class="control" :disabled="!stats.formats.length" :aria-pressed="!type" @click="type = ''">{{ copy.all }}</button>
              <button v-for="item in stats.formats" :key="item" type="button" class="control"
                :aria-pressed="type === item" @click="type = type === item ? '' : item">{{ copy.formats[item] ?? item }}</button>
            </div>
          </fieldset>
          <fieldset class="filter-chips" :class="{ placeholder: isLoading }" :inert="isLoading">
            <legend>{{ copy.genre }}</legend>
            <div class="filter-row" data-lenis-prevent>
              <button type="button" class="control" :disabled="!stats.genres.length" :aria-pressed="!genre" @click="genre = ''">{{ copy.all }}</button>
              <button v-for="item in stats.genres" :key="item" type="button" class="control"
                :aria-pressed="genre === item" @click="genre = genre === item ? '' : item">{{ item }}</button>
            </div>
          </fieldset>
          <div class="result-bar" :class="{ placeholder: isLoading }" :inert="isLoading">
            <p aria-live="polite" aria-atomic="true">{{ copy.count(filtered.length) }}</p>
            <button v-if="isFiltered || order !== 'score'" class="control" type="button" @click="clear">{{ copy.clear }}</button>
          </div>
          <div v-if="!isLoading && !filtered.length" class="week-empty">
            <img :src="landingArt('empty/search')" v-bind="artSize('empty/search')" alt="" loading="lazy" />
            <div><p>{{ isFiltered ? copy.empty : copy.emptyDay }}</p>
              <button v-if="isFiltered" class="control" type="button" @click="clear">{{ copy.clear }}</button>
            </div>
          </div>
          <component
            v-else :is="view === 'collage' ? SeasonCarousel : 'div'"
            v-bind="view === 'collage' ? { day: selected, loading: isLoading, label: copy.carousel(day.label), hint: carouselHint } : {}"
            @update:hint="carouselHint = $event"
          >
            <ul :class="view === 'collage' ? 'poster-grid' : 'poster-list'">
              <template v-if="isLoading">
                <li v-for="n in pageSize" :key="n" class="poster" :style="{ '--tilt': (n % 2 ? -1 : 1) + 'deg' }">
                  <div class="poster-cover lp-shimmer"></div>
                  <div class="poster-copy"><p class="poster-title"><span class="poster-line lp-shimmer"></span></p></div>
                </li>
              </template>
              <template v-else>
                <li v-for="(anime, index) in filtered.slice(0, limit)" :id="`anime-result-${index}`" :key="anime.malId"
                  tabindex="-1" class="poster" :style="{ '--tilt': (index % 2 ? 1 : -1) + 'deg' }">
                  <div class="poster-cover">
                    <img v-if="anime.imageUrl && !imageErrors.has(anime.malId)" :src="anime.imageUrl" alt=""
                      loading="lazy" decoding="async" @error="imageErrors.add(anime.malId)" />
                    <span v-else>{{ copy.noPoster }}</span>
                  </div>
                  <div class="poster-copy">
                    <p class="poster-title" :title="anime.title">{{ anime.title }}</p>
                    <p v-if="view === 'list'" class="poster-meta">
                      <span>{{ copy.rating(anime.score) }}</span>
                      <span v-if="anime.type">{{ copy.formats[anime.type] ?? anime.type }}</span>
                      <span>{{ copy.episodes(anime.episodes) }}</span><span>{{ day.label }}</span>
                    </p>
                  </div>
                </li>
              </template>
            </ul>
          </component>
          <div v-if="isLoading || filtered.length" class="board-footer" :class="{ placeholder: isLoading }" :inert="isLoading">
            <RouterLink :to="{ name: 'login' }">{{ copy.add }}</RouterLink>
            <button v-if="filtered.length > limit" class="control" type="button" @click="more">{{ copy.more }}</button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.showcase { background:radial-gradient(ellipse at 15% 30%,#24173b 0%,transparent 62%),#100d19; }
.week-board { --board-edge:#e5d6f3; --carousel-ink:#392253; --landing-focus:var(--carousel-ink); min-width:0; position:relative; isolation:isolate; padding:clamp(1.25rem,2.5vw,2rem); margin-top:.45rem; background:linear-gradient(145deg,#fff9ffb5,#eedcfa35),color-mix(in srgb,var(--landing-accent) 26%,#eee0ff); color:#281837; border-radius:.35rem .35rem .95rem .3rem; }
.week-board::before { content:''; position:absolute; inset:0; border-radius:inherit; background:url('../../../assets/landing/textures/paper-grain.webp') repeat center / 192px auto; opacity:.22; mix-blend-mode:multiply; z-index:-1; pointer-events:none; }
.board-tab { display:inline-block; color:white; background:#362452; padding:.45rem .7rem; font-size:clamp(.95rem,2vw,1.2rem); transform:rotate(-1deg); }
.board-tools,.result-bar,.board-footer { display:flex; flex-wrap:wrap; align-items:end; gap:.5rem 1rem; margin-top:.9rem; }
.board-tools label { display:grid; gap:.22rem; font-weight:700; font-size:.82rem; flex:1 1 12rem; }
.board-tools label:nth-child(2) { flex:0 1 11rem; }
.board-tools :is(input,select),.control { color:#281837; background:#fff8ff; border:1px solid #785f8b; min-height:2.25rem; padding:.3rem .6rem; border-radius:.38rem; font-size:.78rem; }
.board-tools input { width:100%; }
.control { font-weight:700; cursor:pointer; }
.control[aria-pressed=true] { color:white; background:#392253; border-color:#392253; }
.control:is(:hover,:focus-visible):enabled { background:#f4e9ff; box-shadow:0 2px 6px #39225330; }
.control[aria-pressed=true]:is(:hover,:focus-visible):enabled { background:#4b3068; }
.view-toggle,.filter-row { display:flex; flex-wrap:wrap; gap:.3rem; }
.filter-chips { min-inline-size:0; margin-top:.65rem; padding:0; border:0; }
.filter-row { flex-wrap:nowrap; overflow-x:auto; padding:.4rem; margin:-.4rem; }
.filter-row button { flex:none; }
.control:disabled { opacity:.65; cursor:default; }
.placeholder { visibility:hidden; }
.filter-chips legend { margin-bottom:.25rem; font-weight:800; font-size:.8rem; }
.filter-chips .control { border-radius:2rem; }
.result-bar,.board-footer { justify-content:space-between; align-items:center; }
.result-bar { font:800 .83rem var(--font-mono); min-height:2.25rem; }
.poster-grid,.poster-list { display:grid; gap:.75rem; }
.poster-list { margin-top:.55rem; }
.poster-grid { grid-auto-flow:column; grid-auto-columns:9.5rem; padding:.6rem; }
.poster { min-width:0; background:#fff8ee; box-shadow:1px 4px 9px #3d28592f; padding:.35rem; }
.poster-grid .poster { display:grid; grid-template-rows:minmax(0,1fr) auto; aspect-ratio:2/3; scroll-snap-align:start; transform:rotate(var(--tilt)); }
.poster-grid .poster-cover { aspect-ratio:auto; }
.poster-grid .poster:focus { transform:none; }
.poster-cover { position:relative; aspect-ratio:2/3; background:#302044; display:grid; place-items:center; color:#fff4ff; font:600 .71rem var(--font-mono); }
.poster-cover img { display:block; position:absolute; inset:0; width:100%; height:100%; min-width:0; min-height:0; object-fit:scale-down; }
.poster-title { font-size:.86rem; font-weight:800; overflow-wrap:anywhere; padding:.3rem; }
.poster-grid .poster-title { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden; line-height:1.25; min-height:2.5em; padding:0; margin:.38rem .18rem .16rem; }
.poster-list .poster { display:grid; grid-template-columns:2.7rem minmax(0,1fr); align-items:center; gap:.45rem; border-radius:.32rem; }
.poster-meta { display:flex; gap:.1rem .65rem; flex-wrap:wrap; padding-inline:.3rem; font-size:.76rem; }
.week-empty { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:.5rem; text-align:center; font-weight:700; margin:.6rem 0; }
.week-empty img { width:6.5rem; height:auto; }
.week-empty button { margin-top:.5rem; }
.board-footer { min-height:2.25rem; }
.board-footer a { text-decoration:underline; text-underline-offset:.2em; font-weight:700; font-size:.85rem; }
.week-board :is(button,input,select,a,.poster):focus { outline-color:#503077; }
.poster:focus { outline:2px solid #503077; }
.poster-cover.lp-shimmer { background:#c4b4d4; }
.poster-line { display:block; height:.75rem; width:70%; margin-top:.25rem; }
@media (min-width:42rem) { .poster-grid { grid-auto-columns:11rem; } }
@media (min-width:64rem) { .poster-grid { grid-auto-columns:12.5rem; } }
</style>
