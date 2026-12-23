<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { registerSchema } from '@aniweek/shared'
import { useAuthStore } from '../../../stores/auth'
import { HttpError } from '../../../lib/http'
import { Eye, EyeOff } from 'lucide-vue-next'

import { env } from '../../../lib/env'
import AuthShell from '../components/AuthShell.vue'
import AuthTextField from '../components/AuthTextField.vue'
import AuthButton from '../components/AuthButton.vue'
import AuthProviderButton from '../components/AuthProviderButton.vue'
import IconGoogle from '../components/icons/IconGoogle.vue'
import IconGithub from '../components/icons/IconGithub.vue'

const API_URL = env.VITE_API_URL

const email = ref('')
const username = ref('')
const password = ref('')
const error = ref<string | null>(null)
const loading = ref(false)
const showPassword = ref(false)
const auth = useAuthStore()
const router = useRouter()

async function onSubmit() {
  error.value = null

  const parsed = registerSchema.safeParse({
    email: email.value,
    username: username.value,
    password: password.value,
  })
  if (!parsed.success) {
    error.value = parsed.error.issues[0]?.message ?? 'Dados inválidos'
    return
  }

  loading.value = true
  try {
    await auth.register(parsed.data)
    await router.push({ name: 'home' })
  } catch (err) {
    error.value = err instanceof HttpError ? err.message : 'Não foi possível criar a conta.'
  } finally {
    loading.value = false
  }
}

function loginWithProvider(provider: 'google' | 'github') {
  window.location.href = `${API_URL}/auth/oauth/${provider}`
}
</script>

<template>
  <AuthShell :hero-subtitle="$t('landing.hero.deck')">
    <template #hero-title>{{ $t('auth.screens.registerHero') }}</template>

    <div class="font-mono mb-2.5 text-[11.5px] tracking-[0.12em] text-(--brand-primary)">
      {{ $t('auth.screens.registerEyebrow') }}
    </div>
    <h1 class="font-display mb-2 text-[28px] font-extrabold text-(--ink-text)">{{ $t('auth.screens.registerTitle') }}</h1>
    <p class="mb-6 text-[14.5px] text-(--ink-text-muted)">{{ $t('auth.screens.registerDeck') }}</p>

    <div class="mb-5 flex gap-3">
      <AuthProviderButton label="Google" @click="loginWithProvider('google')">
        <template #icon><IconGoogle /></template>
      </AuthProviderButton>
      <AuthProviderButton label="GitHub" @click="loginWithProvider('github')">
        <template #icon><IconGithub /></template>
      </AuthProviderButton>
    </div>

    <div class="mb-5 flex items-center gap-3">
      <div class="h-px flex-1 bg-white/8" />
      <span class="font-sans text-[11px] tracking-[0.06em] text-(--ink-text-faint) uppercase">
        {{ $t('auth.screens.emailOption') }}
      </span>
      <div class="h-px flex-1 bg-white/8" />
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <AuthTextField
        id="username"
        v-model="username"
        :label="$t('auth.screens.username')"
        autocomplete="username"
        :placeholder="$t('auth.usernamePlaceholder')"
        required
      />
      <AuthTextField
        id="email"
        v-model="email"
        :label="$t('auth.screens.email')"
        type="email"
        autocomplete="email"
        placeholder="voce@email.com"
        required
      />
      <AuthTextField
        id="password"
        v-model="password"
        :type="showPassword ? 'text' : 'password'"
        :label="$t('auth.screens.password')"
        autocomplete="new-password"
        :placeholder="$t('auth.screens.passwordHint')"
        required
      >
      <template #trailing>
          <button
            type="button"
            v-tooltip="$t('auth.screens.showPassword')"
            class="text-(--ink-text-faint) hover:text-(--ink-text)"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="h-4 w-4" />
            <Eye v-else class="h-4 w-4" />
          </button>
        </template>
    </AuthTextField>

      <p v-if="error" class="text-sm text-(--ink-error)">{{ error }}</p>

      <AuthButton type="submit" :loading="loading" class="mt-1">
        {{ loading ? $t('auth.screens.registerLoading') : $t('auth.screens.create') }}
      </AuthButton>

      <p class="text-center text-[12px] text-(--ink-text-faint)">
        {{ $t('auth.screens.termsLead') }}
        <RouterLink :to="{ name: 'privacy', hash: '#termos' }" class="text-(--brand-primary) hover:text-(--brand-secondary)">
          {{ $t('auth.screens.terms') }}
        </RouterLink>
        {{ $t('auth.screens.and') }}
        <RouterLink :to="{ name: 'privacy', hash: '#privacidade' }" class="text-(--brand-primary) hover:text-(--brand-secondary)">
          {{ $t('auth.screens.privacy') }}
        </RouterLink>.
      </p>
    </form>

    <p class="mt-6 text-center text-[13.5px] text-(--ink-text-muted)">
      {{ $t('auth.screens.hasAccount') }}
      <RouterLink :to="{ name: 'login' }" class="text-(--brand-primary) hover:text-(--brand-secondary)">
        {{ $t('auth.screens.login') }}
      </RouterLink>
    </p>
  </AuthShell>
</template>
