<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import LogoSymbol from '../LogoSymbol.vue'
import { draft, lead } from '../../composables/useLead.js'
import { prefersReducedMotion } from '../../motion.js'
import { navigateTo } from '../../navigation.js'

/** Une petite conversation automatique : la réponse choisie démarre le formulaire de contact. */
const REPLIES = ['store', 'showcase', 'app', 'curious']

const { t } = useI18n()
const thread = ref(null)
/** `{ me, key }` : texte pris dans `hero.phone.messages`. */
const messages = ref([])
const typing = ref(false)
/** Ce que le visiteur peut faire : 'replies', 'go' ou rien pendant que ça écrit. */
const stage = ref(null)
let need = null
let timers = []

const later = (delay, run) => timers.push(setTimeout(run, prefersReducedMotion() ? 0 : delay))

const push = async (message) => {
  messages.value.push(message)
  await nextTick()
  thread.value?.scrollTo({ top: thread.value.scrollHeight, behavior: 'smooth' })
}

const say = (keys, next) => {
  stage.value = null
  typing.value = true
  keys.forEach((key, i) =>
    later(700 * (i + 1), () => {
      push({ key })
      if (i < keys.length - 1) return
      typing.value = false
      stage.value = next
    }),
  )
}

const answer = (id) => {
  push({ me: true, key: `replies.${id}` })
  if (id === 'curious') return say(['tip', 'tipNight'], 'replies')
  need = id
  say(['go'], 'go')
}

const goOn = () => {
  lead.value = { brand: draft.brand, need }
  navigateTo('contact')
}

onMounted(() => say(['hello', 'ask'], 'replies'))
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="messages">
    <div class="head">
      <span class="avatar"><LogoSymbol /></span>
      <strong>Hudayfa</strong>
      <small>{{ t('hero.phone.messages.auto') }}</small>
    </div>
    <div ref="thread" class="thread" aria-live="polite">
      <p v-for="(message, i) in messages" :key="i" class="bubble" :class="{ me: message.me }">
        {{ t(`hero.phone.messages.${message.key}`) }}
      </p>
      <p v-if="typing" class="bubble dots" aria-hidden="true"><i></i><i></i><i></i></p>
    </div>
    <div class="choices">
      <template v-if="stage === 'replies'">
        <button v-for="id in REPLIES" :key="id" type="button" @click="answer(id)">
          {{ t(`hero.phone.messages.replies.${id}`) }}
        </button>
      </template>
      <button v-else-if="stage === 'go'" type="button" class="go" @click="goOn">
        {{ t('hero.phone.messages.continue') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.messages {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 0 4cqw 12cqw;
  background: #fff;
  color: #1c1f1d;
}

.head {
  display: grid;
  justify-items: center;
  padding: 2cqw 0 3cqw;
  border-bottom: 1px solid #ececea;
  font-size: max(12px, 4cqw);
}

.head small {
  color: #63685f;
  font-size: max(10px, 3.2cqw);
}

.avatar {
  display: grid;
  place-items: center;
  width: 14cqw;
  height: 14cqw;
  margin-bottom: 1.5cqw;
  border-radius: 50%;
  background: var(--color-green);
  color: #fff;
}

.avatar svg {
  width: 55%;
}

.thread {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2cqw;
  min-height: 0;
  padding: 4cqw 0;
  overflow-y: auto;
  scrollbar-width: none;
}

.bubble {
  align-self: flex-start;
  max-width: 82%;
  padding: 2.4cqw 3.8cqw;
  border-radius: 5cqw 5cqw 5cqw 1.4cqw;
  background: #ececea;
  font-size: max(12px, 4.2cqw);
  line-height: 1.35;
  transform-origin: 0 100%;
  animation: bubble 0.35s var(--ease-spring);
}

.bubble.me {
  align-self: flex-end;
  border-radius: 5cqw 5cqw 1.4cqw 5cqw;
  background: var(--color-green);
  color: #fff;
  transform-origin: 100% 100%;
}

@keyframes bubble {
  from {
    opacity: 0;
    transform: translateY(3cqw) scale(0.8);
  }
}

.dots {
  display: flex;
  gap: 1.2cqw;
}

.dots i {
  width: 1.9cqw;
  height: 1.9cqw;
  margin-block: 1.6cqw;
  border-radius: 50%;
  background: #8b8f88;
  animation: dot 1s ease-in-out infinite;
}

.dots i:nth-child(2) {
  animation-delay: 0.15s;
}

.dots i:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes dot {
  30% {
    transform: translateY(-1.4cqw);
  }
  60% {
    transform: none;
  }
}

.choices {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-content: end;
  gap: 2cqw;
  min-height: 90px;
}

.choices button {
  min-height: 40px;
  padding: 1cqw 2cqw;
  border: 1.5px solid var(--color-green);
  border-radius: 5cqw;
  color: var(--color-green);
  font-size: max(11.5px, 3.8cqw);
  font-weight: 700;
  line-height: 1.15;
  animation: bubble 0.35s var(--ease-spring) backwards;
}

.choices .go {
  grid-column: 1 / -1;
  background: var(--color-green);
  color: #fff;
}
</style>
