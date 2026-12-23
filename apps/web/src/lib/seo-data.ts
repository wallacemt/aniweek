// Dados puros de SEO: usados em runtime (useSeo) e no build (scripts/prerender-head.ts).
// Sem imports do app, porque o vite.config roda em Node, fora do bundle.
export type SeoLocale = 'pt-BR' | 'en' | 'es'

export const origin = 'https://aniweek.wallacedev.com.br'
export const routePaths: Record<string, Record<SeoLocale, string>> = {
  home: { 'pt-BR':'/', en:'/en/', es:'/es/' },
  privacy: { 'pt-BR':'/privacidade', en:'/en/privacy', es:'/es/privacidad' },
  help: { 'pt-BR':'/ajuda', en:'/en/help', es:'/es/ayuda' },
  login: { 'pt-BR':'/login', en:'/en/login', es:'/es/login' },
  register: { 'pt-BR':'/register', en:'/en/register', es:'/es/registro' },
}
export const seoCopy: Record<SeoLocale, { homeTitle:string; homeDescription:string; privacyTitle:string; privacyDescription:string; loginTitle:string; registerTitle:string }> = {
  'pt-BR': {homeTitle:'AnimeWeek — calendário semanal de animes',homeDescription:'Veja as estreias da temporada, organize a semana, marque cada episódio e guarde os animes terminados no seu museu.',privacyTitle:'Privacidade — AnimeWeek',privacyDescription:'Saiba como o AnimeWeek trata seus dados pessoais.',loginTitle:'Entrar — AnimeWeek',registerTitle:'Criar conta — AnimeWeek'},
  en: {homeTitle:'AnimeWeek — your weekly anime calendar',homeDescription:'Explore season premieres, plan your week, track every episode, and save finished anime to your collection.',privacyTitle:'Privacy — AnimeWeek',privacyDescription:'Learn how AnimeWeek handles your personal data.',loginTitle:'Sign in — AnimeWeek',registerTitle:'Create account — AnimeWeek'},
  es: {homeTitle:'AnimeWeek — calendario semanal de anime',homeDescription:'Descubre los estrenos, organiza tu semana, registra cada episodio y guarda el anime terminado en tu colección.',privacyTitle:'Privacidad — AnimeWeek',privacyDescription:'Conoce cómo AnimeWeek trata tus datos personales.',loginTitle:'Iniciar sesión — AnimeWeek',registerTitle:'Crear cuenta — AnimeWeek'},
}
