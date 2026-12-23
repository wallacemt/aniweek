<script setup lang="ts">
import { computed, ref } from 'vue'
import { useThemeStore } from '../../../stores/theme'
import { useNearViewport } from '../composables/useNearViewport'
import { landingCopy } from '../copy'
import { artSize, landingArt, statuses, weekdays } from '../media'
import AnimatedList from './ui/AnimatedList.vue'
import AvatarCircles from './ui/AvatarCircles.vue'
import BentoGrid from './ui/BentoGrid.vue'
import BorderBeam from './ui/BorderBeam.vue'
import MagicCard from './ui/MagicCard.vue'

const copy = landingCopy.tour
const achievements = ['first-season', '100-episodes', 'museum-10', 'night-owl', 'social-5', 'streak-7']
const seasons = landingCopy.footer.seasons
const seasonOptions = [
  { id: 'spring', get label() { return seasons.SPRING }, tint: '#80eac6' },
  { id: 'summer', get label() { return seasons.SUMMER }, tint: '#ffd57d' },
  { id: 'fall', get label() { return seasons.FALL }, tint: '#ffb691' },
  { id: 'winter', get label() { return seasons.WINTER }, tint: '#9accff' },
] as const
const themeStore = useThemeStore()
const startingSeason = seasonOptions.find(({ id }) => id === themeStore.season.toLowerCase())
const chosen = ref(startingSeason ?? seasonOptions[0])
const themes = ref<HTMLElement>()
const seenThemes = useNearViewport(themes, '120px 0px', true)
const seasonScene = computed(() => seenThemes.value ? landingArt(`seasons/${chosen.value.id}`) : undefined)
const calendarStatus = ref(0)
const avatarImages = Array.from({ length: 8 }, (_, index) => landingArt(`avatars/avatar-0${index + 1}`))
const example = computed(() => copy.socialExamples.map((text, index) => ({
  type: copy.socialTypes[index], text, avatar: [1, 4, 7][index] ?? 0,
})))
const tab = ref<'example' | 'empty'>('example')
</script>

<template>
  <section id="features" tabindex="-1" class="landing-section feature-section" aria-labelledby="feature-title">
    <div class="landing-shell">
      <header class="landing-section-head">
        <h2 class="lp-display" id="feature-title">{{ copy.title }}</h2>
      </header>
      <BentoGrid>
        <MagicCard class="feature-tile tile-calendar tape-corner">
          <BorderBeam />
          <div class="tile-copy">
            <h3 class="lp-display">{{ copy.calendar.title }}</h3>
            <p>{{ copy.calendar.text }}</p>
          </div>
          <img class="tile-art" :src="landingArt('feature-calendar')" width="660" height="495" :alt="copy.calendar.alt" loading="lazy" decoding="async" />
          <div class="tile-demo calendar-demo">
            <div class="calendar-days" aria-hidden="true">
              <img v-for="day in weekdays.slice(0, 4)" :key="day.id" :src="landingArt(`stickers/${day.id}`)" v-bind="artSize(`stickers/${day.id}`)" alt="" loading="lazy" decoding="async" />
            </div>
            <button type="button" class="demo-button" :aria-label="copy.changeStatus" @click="calendarStatus = (calendarStatus + 1) % statuses.length">
              <img :src="landingArt(`stickers/${statuses[calendarStatus]?.id}`)" v-bind="artSize(`stickers/${statuses[calendarStatus]?.id}`)" alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <span aria-live="polite">{{ statuses[calendarStatus]?.label }}</span><span aria-hidden="true">↻</span>
            </button>
            <small>{{ copy.exampleStatus }}</small>
          </div>
        </MagicCard>

        <MagicCard class="feature-tile tile-museum tape-corner">
          <div class="tile-copy">
            <h3 class="lp-display">{{ copy.museum.title }}</h3>
            <p>{{ copy.museum.text }}</p>
          </div>
          <img class="tile-art" :src="landingArt('feature-museum')" width="600" height="450" :alt="copy.museum.alt" loading="lazy" decoding="async" />
          <div class="tile-demo shelf">
            <span class="tile-date shelf-label">{{ copy.achievements }}</span>
            <ul :aria-label="copy.planned">
              <li v-for="(id, index) in achievements" :key="id">
                <img :src="landingArt(`badges/badge-${id}`)" v-bind="artSize(`badges/badge-${id}`)" alt="" aria-hidden="true" loading="lazy" decoding="async" />
                <span>{{ copy.badges[index] }}</span>
              </li>
            </ul>
          </div>
        </MagicCard>

        <MagicCard class="feature-tile tile-themes" :style="{ '--tile-accent': chosen.tint }">
          <div ref="themes" class="theme-scene" aria-hidden="true">
            <img v-if="seasonScene" :key="chosen.id" :src="seasonScene" width="1280" height="720" alt="" loading="lazy" decoding="async" />
          </div>
          <div class="tile-copy">
            <h3 class="lp-display">{{ copy.themes.title }}</h3>
            <p>{{ copy.themes.text }}</p>
          </div>
          <img class="tile-art" :src="landingArt('feature-themes')" width="570" height="428" :alt="copy.themes.alt" loading="lazy" decoding="async" />
          <div class="tile-demo">
            <div class="theme-options" role="group" :aria-label="copy.preview">
              <button v-for="option in seasonOptions" :key="option.id" type="button" class="demo-button" :aria-pressed="chosen.id === option.id" @click="chosen = option">
                {{ option.label }}
              </button>
            </div>
          </div>
        </MagicCard>

        <MagicCard class="feature-tile tile-social tape-corner">
          <div class="tile-copy">
            <h3 class="lp-display">{{ copy.social.title }}</h3>
            <p>{{ copy.social.text }}</p>
            <AvatarCircles :avatars="avatarImages" />
          </div>
          <img class="tile-art" :src="landingArt('feature-social')" width="700" height="525" :alt="copy.social.alt" loading="lazy" decoding="async" />
          <div class="tile-demo social-demo">
            <div class="social-controls" role="group" :aria-label="copy.socialOptions">
              <button type="button" class="demo-button" :aria-pressed="tab === 'example'" @click="tab = 'example'">{{ copy.example }}</button>
              <button type="button" class="demo-button" :aria-pressed="tab === 'empty'" @click="tab = 'empty'">{{ copy.empty }}</button>
            </div>
            <AnimatedList v-if="tab === 'example'" :items="example" v-slot="{ item }">
              <img :src="avatarImages[item.avatar]" width="72" height="72" alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <div><small>{{ item.type }}</small><span>{{ item.text }}</span></div>
            </AnimatedList>
            <div v-else class="social-empty">
              <figure><img :src="landingArt('empty/followers')" v-bind="artSize('empty/followers')" alt="" aria-hidden="true" loading="lazy" decoding="async" /><figcaption>{{ copy.followers }}</figcaption></figure>
              <figure><img :src="landingArt('empty/notifications')" v-bind="artSize('empty/notifications')" alt="" aria-hidden="true" loading="lazy" decoding="async" /><figcaption>{{ copy.notifications }}</figcaption></figure>
            </div>
          </div>
        </MagicCard>
      </BentoGrid>
    </div>
  </section>
</template>

<style scoped>
.feature-section { background:linear-gradient(165deg,#130e22,var(--landing-bg) 80%); padding-bottom:clamp(3rem,6vw,5rem); }
.feature-tile { --tile-accent:#d2a8fc; display:grid; align-content:space-between; position:relative; padding:clamp(1.25rem,2.5vw,2rem); grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); grid-template-areas:"copy art" "demo demo"; gap:1rem; align-items:center; color:#fff6ff; border:1px solid #796498; border-radius:.35rem 1.2rem .45rem 1rem; background:repeating-linear-gradient(0deg,#fff0 0 27px,#fff1 27px 28px),#251932; isolation:isolate; }
.tile-calendar { grid-column:span 7; min-height:21rem; margin-top:1rem; --tile-accent:#d3a9ff; }
.tile-museum { grid-column:span 5; min-height:24rem; margin-top:3rem; background-color:#35233d; --tile-accent:#f7ca93; }
.tile-themes { grid-column:span 5; min-height:20rem; margin-top:-2.5rem; background-color:#192d33; }
.tile-social { grid-column:span 7; min-height:22rem; background-color:#201d41; --tile-accent:#a2e3ff; }
.tile-copy { grid-area:copy; min-width:0; position:relative; }
.tile-date { display:inline-block; color:#171021; background:var(--tile-accent); padding:.3rem .48rem; font:800 .7rem var(--font-mono); rotate:-3deg; text-shadow:none; }
.tile-copy h3 { font-size:clamp(1.35rem,2.5vw,2.55rem); margin:0 0 .55rem; text-wrap:balance; }
.tile-copy p { max-width:30ch; margin-bottom:.6rem; }
.tile-art { grid-area:art; justify-self:center; width:100%; max-width:18rem; height:auto; object-fit:contain; filter:drop-shadow(0 10px 8px #0009); pointer-events:none; }
.tile-demo { grid-area:demo; position:relative; }
.demo-button { display:inline-flex; align-items:center; gap:.35rem; min-height:2.3rem; background:#170f27; color:#f7edff; padding:.28rem .55rem; border:1px solid #9985b1; border-radius:.35rem; font:700 .72rem var(--font-mono); cursor:pointer; }
.demo-button[aria-pressed="true"] { background:var(--tile-accent); color:#171021; border-color:transparent; }
.demo-button:is(:hover,:focus-visible) { background:#2b1d40; box-shadow:0 2px 6px #08031180; }
.demo-button[aria-pressed="true"]:is(:hover,:focus-visible) { background:color-mix(in srgb,var(--tile-accent) 86%,white); }
.calendar-demo { display:flex; align-items:center; flex-wrap:wrap; gap:.4rem; }
.calendar-demo small { flex-basis:100%; }
.calendar-days { display:flex; gap:.2rem; background:#1a1129; padding:.3rem; border-radius:.35rem; }
.calendar-days img,.demo-button img { width:27px; height:auto; }
.shelf { background:#1d1426; padding:clamp(1.25rem,2.5vw,2rem); border-radius:.55rem; border-bottom:4px solid #79567e; rotate:1deg; }
.shelf-label { rotate:-2deg; }
.shelf ul { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:.2rem; padding-top:.45rem; }
.shelf li { display:grid; justify-items:center; align-content:start; gap:.12rem; text-align:center; font-size:.58rem; line-height:1.15; overflow-wrap:anywhere; }
.shelf img { width:min(100%,56px); height:auto; }
.theme-scene { position:absolute; z-index:-2; inset:0 0 0 52%; overflow:hidden; border-radius:inherit; opacity:.32; mask-image:linear-gradient(90deg,transparent,#000 32%); }
.theme-scene img { display:block; width:100%; height:100%; object-fit:cover; }
.theme-options,.social-controls { display:flex; flex-wrap:wrap; gap:.35rem; }
.social-demo { width:min(100%,19rem); border:1px solid #8971ac; background:#1b142d; border-radius:.55rem; min-height:10.4rem; padding:clamp(1.25rem,2.5vw,2rem); }
.social-controls { margin-bottom:.52rem; }
.social-demo :deep(li) { background:#302449; padding:.22rem .32rem; border-radius:.35rem; font-size:.74rem; line-height:1.2; }
.social-demo :deep(li img) { width:30px; height:30px; border-radius:50%; }
.social-demo :deep(li small) { display:block; font:.58rem var(--font-mono); color:#dfc9fd; }
.social-empty { display:flex; justify-content:space-around; gap:.4rem; text-align:center; font-size:.72rem; }
.social-empty img { width:72px; height:auto; margin-inline:auto; }
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .shelf img { transition:transform .22s; }
  .shelf li:hover img { transform:perspective(8rem) rotateY(-22deg) rotateZ(-8deg) scale(1.2); }
}
@media (max-width:53rem) {
  .feature-tile { grid-column:auto; margin-top:0; min-height:18.5rem; }
  .tile-museum { min-height:20rem; }
  .tile-social { min-height:21rem; }
}
@media (max-width:28rem) {
  .shelf ul { grid-template-columns:repeat(3,minmax(0,1fr)); row-gap:.55rem; }
  .feature-tile { grid-template-columns:minmax(0,1fr); grid-template-areas:"copy" "art" "demo"; }
  .tile-art { max-width:11rem; }
}
</style>
