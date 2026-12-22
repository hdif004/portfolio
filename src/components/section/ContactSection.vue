<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { draft, lead } from '../../composables/useLead.js'
import { prefersReducedMotion } from '../../motion.js'
import { STEPS, useProjectForm } from '../../composables/useProjectForm.js'

const EMAIL = 'hudayfa.k.pro@gmail.com'
/** Le temps de voir son choix se colorer avant de passer à la question suivante. */
const AUTO_NEXT_DELAY = 320

const { t } = useI18n()
const {
  answers,
  step,
  status,
  question,
  options,
  isSingle,
  isFilled,
  choose,
  setNeed,
  display,
  brief,
  send,
  reset,
} = useProjectForm()

const heading = ref(null)
const layout = ref(null)
const isSent = computed(() => status.value === 'sent')
const isSending = computed(() => status.value === 'sending')

watchEffect(() => {
  draft.progress = isSent.value ? STEPS + 1 : step.value
  draft.need = answers.need
  draft.brand = answers.brand
  draft.picks = [answers.ready, answers.problems, answers.goals, answers.uses].flat().length
})

/** Titre personnalisé et rappel des réponses, quand le projet a été commencé dans la démo. */
const title = computed(() =>
  lead.value && answers.brand.trim()
    ? t('contact.titleBrand', { brand: answers.brand.trim() })
    : t('contact.title'),
)
const recap = computed(() =>
  lead.value && step.value === 1 && !isSent.value
    ? [answers.brand.trim(), display('need')].filter(Boolean)
    : [],
)

const questionTitle = computed(() =>
  isSent.value
    ? t('contact.sent.title', { name: answers.firstName.trim() })
    : t(`contact.${question.value}.title`),
)
const questionHint = computed(() =>
  isSent.value
    ? t('contact.sent.hint', { reach: answers.reach.trim() })
    : t(`contact.${question.value}.hint`),
)
const nextLabel = computed(() => {
  if (question.value === 'who') return t(isSending.value ? 'contact.sending' : 'contact.send')
  return t(isFilled.value ? 'contact.next' : 'contact.skip')
})

let autoNext
onBeforeUnmount(() => clearTimeout(autoNext))

/** Le focus suit la question, sans faire bouger la page. */
const focusHeading = async () => {
  await nextTick()
  heading.value?.focus({ preventScroll: true })
}

const goTo = (next) => {
  clearTimeout(autoNext)
  if (status.value === 'error') status.value = 'idle'
  step.value = next
  focusHeading()
}

/** « Continuer » dans la démo : la marque et le type de site sont repris, on passe à la suite. */
watch(lead, (project) => {
  if (!project) return
  if (isSent.value) reset()
  answers.brand = project.brand
  setNeed(project.need)
  goTo(1)
})

const onChoose = (id) => {
  choose(id)
  if (!isSingle.value) return
  clearTimeout(autoNext)
  autoNext = setTimeout(() => goTo(step.value + 1), AUTO_NEXT_DELAY)
}

const onSubmit = async (event) => {
  if (isSent.value) {
    lead.value = null
    reset()
    return focusHeading()
  }
  if (question.value !== 'who') return goTo(step.value + 1)

  // `required` accepte des espaces : on vérifie qu'il y a vraiment quelque chose.
  const blank = ['firstName', 'reach'].find((key) => !answers[key].trim())
  if (blank) {
    answers[blank] = ''
    return event.target.elements[blank].focus()
  }
  await send()
  if (!isSent.value) return
  await focusHeading()
  // Sur mobile, le brief est sous le formulaire : on cadre les deux pour voir le départ du fichier.
  if (window.innerWidth < 900) {
    const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
    layout.value.scrollIntoView({ behavior, block: 'center' })
  }
}
</script>

<template>
  <section id="contact" class="section contact">
    <div class="wrap">
      <h2 v-reveal class="title heading">{{ title }}</h2>
      <p v-reveal="{ delay: 80 }" class="intro">
        <span class="when-side">{{ t('contact.introSide') }}</span>
        <span class="when-below">{{ t('contact.introBelow') }}</span>
      </p>

      <div ref="layout" class="layout">
        <form
          v-reveal="{ delay: 120 }"
          class="form"
          :class="{ 'is-sent': isSent }"
          :aria-busy="isSending"
          @submit.prevent="onSubmit"
        >
          <div v-if="!isSent" class="progress">
            <span
              v-for="n in STEPS"
              :key="n"
              aria-hidden="true"
              class="progress-bar"
              :class="{ 'is-done': n - 1 <= step }"
            ></span>
            <span class="progress-text">{{
              t('contact.progress', { step: step + 1, total: STEPS })
            }}</span>
          </div>

          <ul v-if="recap.length" class="recap" :aria-label="t('contact.fromDemo')">
            <li v-for="(item, i) in recap" :key="i" :style="{ '--i': i }">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              {{ item }}
            </li>
          </ul>

          <div :key="isSent ? 'sent' : question" class="question">
            <h3 id="question" ref="heading" tabindex="-1">{{ questionTitle }}</h3>
            <p class="hint">{{ questionHint }}</p>

            <template v-if="!isSent">
              <div v-if="options.length" class="chips" role="group" aria-labelledby="question">
                <button
                  v-for="(option, i) in options"
                  :key="option.id"
                  :style="{ '--i': i }"
                  type="button"
                  class="chip"
                  :aria-pressed="option.selected"
                  @click="onChoose(option.id)"
                >
                  {{ option.label }}
                </button>
              </div>

              <input
                v-else-if="question === 'site'"
                v-model="answers.site"
                class="field"
                type="text"
                name="site"
                inputmode="url"
                autocomplete="url"
                autocapitalize="off"
                spellcheck="false"
                maxlength="200"
                :aria-label="t('contact.site.label')"
                :placeholder="t('contact.site.placeholder')"
              />

              <textarea
                v-else-if="question === 'idea'"
                v-model="answers.idea"
                class="field"
                name="idea"
                rows="4"
                maxlength="2000"
                :aria-label="t('contact.idea.label')"
                :placeholder="
                  t(`contact.idea.${answers.need === 'app' ? 'placeholderApp' : 'placeholder'}`)
                "
              ></textarea>

              <div v-else class="who">
                <label>
                  <span>{{ t('contact.who.firstName') }}</span>
                  <input
                    v-model="answers.firstName"
                    class="field"
                    type="text"
                    name="firstName"
                    autocomplete="given-name"
                    maxlength="80"
                    required
                  />
                </label>
                <label>
                  <span
                    >{{ t('contact.who.brand') }} <small>{{ t('contact.optional') }}</small></span
                  >
                  <input
                    v-model="answers.brand"
                    class="field"
                    type="text"
                    name="brand"
                    autocomplete="organization"
                    maxlength="80"
                  />
                </label>
                <label class="is-wide">
                  <span>{{ t('contact.who.reach') }}</span>
                  <input
                    v-model="answers.reach"
                    class="field"
                    type="text"
                    name="reach"
                    autocomplete="email"
                    autocapitalize="off"
                    spellcheck="false"
                    maxlength="120"
                    required
                  />
                </label>
                <label class="is-wide">
                  <span
                    >{{ t('contact.who.note') }} <small>{{ t('contact.optional') }}</small></span
                  >
                  <textarea
                    v-model="answers.note"
                    class="field"
                    name="note"
                    rows="2"
                    maxlength="3000"
                  ></textarea>
                </label>
                <!-- Piège à robots : masqué visuellement et pour les lecteurs d'écran. -->
                <input
                  v-model="answers.gotcha"
                  type="text"
                  name="_gotcha"
                  class="hidden"
                  tabindex="-1"
                  autocomplete="off"
                  aria-hidden="true"
                />
              </div>
            </template>

            <div class="status" role="status">
              <p v-if="status === 'error'">
                {{ t('contact.error') }} <a :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>
              </p>
            </div>

            <div class="nav">
              <button
                v-if="step > 0 && !isSent"
                type="button"
                class="back"
                :disabled="isSending"
                @click="goTo(step - 1)"
              >
                {{ t('contact.back') }}
              </button>
              <button v-if="isSent" type="submit" class="btn btn-primary next">
                {{ t('contact.again') }}
              </button>
              <button
                v-else-if="!isSingle || isFilled"
                type="submit"
                class="btn btn-primary next"
                :disabled="isSending"
              >
                {{ nextLabel }}
              </button>
            </div>
          </div>
        </form>

        <!-- Le brief, qui se remplit en direct -->
        <aside
          v-reveal="{ from: 'right', delay: 260 }"
          class="brief-area"
          :class="{ 'is-sending': isSending, 'is-sent': isSent }"
          :aria-label="t('contact.brief.label')"
        >
          <!-- Une fois envoyé, le fichier s'envole et laisse la place à l'accusé de réception. -->
          <div v-if="isSent" class="receipt">
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="36" />
              <path d="M25 41.5 36 52l20-23" pathLength="1" />
            </svg>
            <strong>{{ t('contact.brief.received') }}</strong>
            <span>{{ t('contact.brief.file') }}</span>
          </div>
          <div class="brief" :aria-hidden="isSent">
            <div class="brief-bar">
              <span>{{ t('contact.brief.file') }}</span>
              <span class="brief-status">{{
                t(
                  isSent
                    ? 'contact.brief.sent'
                    : isSending
                      ? 'contact.sending'
                      : 'contact.brief.inProgress',
                )
              }}</span>
            </div>
            <div class="brief-body">
              <div>{</div>
              <div
                v-for="(row, i) in brief"
                :key="row.key"
                class="row"
                :class="{ 'is-empty': !row.value }"
              >
                <span class="row-key">"{{ row.key }}"</span>:
                <span :key="row.value" class="row-value">"{{ row.value || '...' }}"</span
                >{{ i < brief.length - 1 ? ',' : '' }}
              </div>
              <div>}</div>
            </div>
          </div>
        </aside>
      </div>

      <p class="direct">
        <span>{{ t('contact.direct') }}</span>
        <a class="text-link" :href="`mailto:${EMAIL}`">{{ EMAIL }}</a>
      </p>
      <p class="privacy">{{ t('contact.privacy') }}</p>
    </div>
  </section>
</template>

<style scoped>
.contact {
  overflow: hidden;
  padding-block: 56px calc(min(100vw - 2 * var(--gutter), 420px) * 0.55 + 36px);
  background: var(--color-sand);
}

.heading {
  font-size: 34px;
  line-height: 1.1;
  overflow-wrap: anywhere;
}

.intro {
  margin: 10px 0 26px;
  color: var(--color-ink-soft);
  line-height: 1.55;
}

.when-side {
  display: none;
}

.layout {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

/* Repris de la démo : la marque et le type de site. */
.recap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.recap li {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  padding: 6px 14px 6px 8px;
  border-radius: 999px;
  background: var(--color-green-pale);
  color: var(--color-green);
  font-size: 14px;
  font-weight: 700;
  overflow-wrap: anywhere;
  animation: chip-in 0.5s var(--ease-spring) calc(0.7s + var(--i) * 0.16s) backwards;
}

.recap svg {
  flex: none;
  width: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* ---------- Questions ---------- */
.form {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 540px;
  padding: 22px 20px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-panel);
  background: var(--color-paper);
}

.progress {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 44px;
  margin-bottom: 12px;
}

.progress-bar {
  flex: 1;
  height: 5px;
  border-radius: 9px;
  background: #dedacd;
  transition: background-color 0.4s;
}

.progress-bar.is-done {
  background: var(--color-green);
}

.progress-text {
  margin-left: 10px;
  color: var(--color-ink-soft);
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}

.question {
  display: flex;
  flex: 1;
  flex-direction: column;
  animation: question-in 0.4s var(--ease-out);
}

@keyframes question-in {
  from {
    opacity: 0;
    transform: translateX(28px);
  }
}

h3 {
  outline: 0 !important;
  font-size: 25px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.015em;
  overflow-wrap: anywhere;
}

.hint {
  margin: 6px 0 20px;
  color: var(--color-ink-soft);
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.chip {
  animation: chip-in 0.45s var(--ease-spring) calc(60ms + var(--i) * 45ms) backwards;
  min-height: 52px;
  padding: 12px 22px;
  border: 1.5px solid var(--color-field);
  border-radius: 999px;
  background: #fff;
  font-weight: 600;
  line-height: 1.3;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    color 0.2s,
    transform 0.2s;
}

@keyframes chip-in {
  from {
    opacity: 0;
    scale: 0.8;
    translate: 0 12px;
  }
}

.chip:active {
  scale: 0.95;
}

@media (hover: hover) {
  .chip:hover {
    border-color: var(--color-green);
    transform: translateY(-2px);
  }
}

.chip[aria-pressed='true'] {
  border-color: var(--color-green);
  background: var(--color-green);
  color: #fff;
}

.field {
  display: block;
  width: 100%;
  min-height: 52px;
  padding: 13px 16px;
  border: 1.5px solid var(--color-field);
  border-radius: 14px;
  background: #fff;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
}

textarea.field {
  resize: vertical;
}

.field::placeholder {
  color: #66736a;
  opacity: 1;
}

.field:focus {
  border-color: var(--color-green);
  outline: 0;
  box-shadow: var(--focus-ring);
}

.who {
  display: grid;
  gap: 14px;
}

.who label {
  display: grid;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
}

.who small {
  color: var(--color-ink-soft);
  font-size: inherit;
  font-weight: 500;
}

.status {
  flex: 1;
  min-height: 24px;
}

.status p {
  margin-block: 16px;
  padding: 12px 16px;
  border-radius: 14px;
  background: #f7e6df;
  color: #7c2f17;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
}

.status a {
  text-decoration: underline;
  overflow-wrap: anywhere;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 52px;
}

.back {
  min-width: 44px;
  min-height: 48px;
  padding: 0 4px;
  color: var(--color-ink-soft);
  font-size: 15px;
  font-weight: 700;
}

.next {
  min-height: 52px;
  margin-left: auto;
  padding-inline: 28px;
}

.next:disabled,
.back:disabled {
  cursor: progress;
  opacity: 0.7;
}

/* ---------- Brief ---------- */
.brief-area {
  position: relative;
  min-width: 0;
}

.brief {
  overflow: hidden;
  border-radius: var(--radius-card);
  background: var(--color-code);
  box-shadow: 0 40px 60px -36px rgb(30 43 33 / 0.6);
  transform: rotate(1.6deg);
  transition: transform 0.7s var(--ease-spring);
}

/* Pendant l'envoi, le fichier se redresse et prend son élan. */
.is-sending .brief {
  transform: translateY(12px) scale(0.96);
}

.is-sent .brief {
  animation: fly 1s cubic-bezier(0.6, 0, 0.7, 0.4) both;
  pointer-events: none;
}

@keyframes fly {
  0% {
    transform: translateY(12px) scale(0.96);
  }
  35% {
    opacity: 1;
    transform: translateY(20px) scale(0.5) rotate(-6deg);
  }
  100% {
    opacity: 0;
    transform: translate(45%, -130%) scale(0.12) rotate(24deg);
  }
}

.receipt {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  animation: receipt-in 0.6s var(--ease-spring) 0.85s backwards;
}

@keyframes receipt-in {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
}

.receipt svg {
  width: 112px;
  margin-bottom: 18px;
  fill: none;
  stroke: #fff;
  stroke-width: 6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.receipt circle {
  fill: var(--color-green);
  stroke: var(--color-green-pale);
  stroke-width: 8;
}

.receipt path {
  stroke-dasharray: 1;
  animation: check 0.45s ease-out 1.15s backwards;
}

@keyframes check {
  from {
    stroke-dashoffset: 1;
  }
}

.receipt strong {
  color: var(--color-green);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.receipt span {
  color: var(--color-ink-soft);
  font-family: var(--font-mono);
  font-size: 14px;
}

.brief-bar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 22px;
  border-bottom: 1px solid #303a33;
  color: var(--color-code-key);
  font-size: 14px;
  font-weight: 600;
}

.brief-status {
  color: #9db59a;
}

.brief-body {
  min-height: 230px;
  padding: 18px 18px 22px;
  color: var(--color-code-text);
  font-family: var(--font-mono);
  font-size: 13.5px;
  line-height: 1.75;
}

.row {
  padding-left: 2ch;
  overflow-wrap: anywhere;
  transition: opacity 0.4s;
}

.row.is-empty {
  opacity: 0.9;
}

.row-key {
  color: var(--color-code-key);
}

.row-value {
  color: var(--color-code-value);
  white-space: pre-line;
  animation: value-in 0.5s ease-out;
}

/* Chaque réponse s'allume en arrivant dans le brief. */
@keyframes value-in {
  from {
    background: rgb(231 200 139 / 0.35);
    color: #fff;
  }
}

/* ---------- Contact direct ---------- */
.direct {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 24px;
  margin-top: 28px;
  color: var(--color-ink-soft);
  font-size: 15px;
}

.direct a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: #2b3a2f;
  font-weight: 600;
}

.privacy {
  margin-top: 10px;
  color: var(--color-ink-soft);
  font-size: 13px;
  line-height: 1.5;
}

@media (min-width: 640px) {
  .form {
    min-height: 500px;
    padding: 32px 36px;
  }

  .who {
    grid-template-columns: 1fr 1fr;
  }

  .is-wide {
    grid-column: 1 / -1;
  }

  h3 {
    font-size: 30px;
  }

  .chips {
    gap: 12px;
  }
}

@media (min-width: 900px) {
  .contact {
    padding-block: 64px 48px;
  }

  .heading {
    font-size: 44px;
  }

  .intro {
    margin: 12px 0 36px;
    font-size: 18px;
  }

  .when-side {
    display: inline;
  }

  .when-below {
    display: none;
  }

  /* Le brief monte à côté du titre : il laisse la place au laptop, en dessous. */
  .wrap {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    column-gap: 48px;
  }

  .wrap > * {
    grid-column: 1;
  }

  .layout {
    display: contents;
  }

  .form {
    grid-column: 1;
  }

  .brief-area {
    grid-row: 1 / span 5;
    grid-column: 2;
    align-self: start;
  }

  .progress {
    margin-bottom: 20px;
  }

  .hint {
    margin-bottom: 24px;
  }

  .brief-body {
    min-height: 250px;
    padding: 22px 24px 26px;
    font-size: 15px;
  }

  .direct {
    margin-top: 36px;
  }
}

/* Sur ordinateur, la carte garde sa hauteur : le laptop ne doit pas remonter sur le brief. */
.is-sent .question {
  justify-content: center;
}

.is-sent .status {
  flex: none;
}

@media (max-width: 899px) {
  .form.is-sent {
    min-height: 0;
  }
}
</style>
