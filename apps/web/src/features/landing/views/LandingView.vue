<script setup lang="ts">
import { ref } from 'vue'
import { landingCopy } from '../copy'
import BackToTop from '../components/BackToTop.vue'
import FeatureTour from '../components/FeatureTour.vue'
import HowItWorks from '../components/HowItWorks.vue'
import LandingCta from '../components/LandingCta.vue'
import LandingFaq from '../components/LandingFaq.vue'
import LandingFooter from '../components/LandingFooter.vue'
import LandingHeader from '../components/LandingHeader.vue'
import LandingHero from '../components/LandingHero.vue'
import LandingKinetic from '../components/LandingKinetic.vue'
import LandingManifesto from '../components/LandingManifesto.vue'
import SeasonNowShowcase from '../components/SeasonNowShowcase.vue'
import SectionDivider from '../components/SectionDivider.vue'
import StickerTable from '../components/StickerTable.vue'
import { useLandingScroll } from '../composables/useLandingScroll'
import { useNearViewport } from '../composables/useNearViewport'
import { useSmoothScroll } from '../composables/useSmoothScroll'
import '../landing.css'

const root = ref<HTMLElement | null>(null)
const finale = ref<HTMLElement>()
const { navigateAnchor, scrollToTop } = useSmoothScroll(root)
const { progress, y, descending } = useLandingScroll(root)
const inFinale = useNearViewport(finale)
</script>

<template>
  <div ref="root" class="landing lp-body">
    <a class="landing-skip" href="#inicio" @click="navigateAnchor">{{ landingCopy.skip }}</a>
    <LandingHeader :navigate-anchor="navigateAnchor" :progress="progress" :y="y" :descending="descending" />
    <main id="inicio" tabindex="-1">
      <LandingHero :navigate-anchor="navigateAnchor" />
      <LandingKinetic />
      <SeasonNowShowcase />
      <LandingManifesto />
      <FeatureTour />
      <HowItWorks />
      <SectionDivider :number="2" />
      <LandingFaq />
      <div ref="finale"><LandingCta /></div>
    </main>
    <LandingFooter :navigate-anchor="navigateAnchor" :scroll-to-top="scrollToTop" />
    <StickerTable v-if="root" :page="root" />
    <BackToTop :progress="progress" :visible="y > 500" :class="{ 'in-finale': inFinale }" @click="scrollToTop" />
    <div class="paper-grain" aria-hidden="true"></div>
  </div>
</template>
