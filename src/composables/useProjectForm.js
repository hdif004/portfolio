import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'

/** Identifiant du formulaire Formspree (la partie après /f/ dans l'adresse fournie par Formspree). */
const FORMSPREE_ID = 'mkjwavgk'
const SEND_TIMEOUT = 15000

export const STEPS = 5

const emptyAnswers = () => ({
  need: '',
  site: '',
  idea: '',
  ready: [],
  problems: [],
  goals: [],
  uses: [],
  timing: '',
  firstName: '',
  brand: '',
  reach: '',
  note: '',
  // Piège à robots : un humain ne remplit jamais ce champ, il est masqué.
  gotcha: '',
})

const NEEDS = {
  store: 'new',
  showcase: 'new',
  both: 'new',
  app: 'app',
  improve: 'existing',
  platform: 'existing',
  fix: 'existing',
  other: 'other',
}
/** Deuxième et troisième questions, selon la nature du projet. */
const DETAIL = { new: 'ready', existing: 'site', app: 'idea', other: 'idea' }
const FOCUS = { new: 'goals', existing: 'problems', app: 'uses', other: 'goals' }

const OPTIONS = {
  need: Object.keys(NEEDS),
  ready: ['logo', 'photos', 'texts', 'domain', 'design'],
  problems: ['sales', 'slow', 'dated', 'bugs', 'hard'],
  goals: ['sell', 'design', 'google', 'leads', 'easy'],
  uses: ['clients', 'orders', 'planning', 'invoices', 'team'],
  timing: ['asap', 'month', 'quarter', 'curious'],
}

/**
 * Questionnaire de contact : réponses, enchaînement des questions, brief et envoi.
 *
 * Les choix sont enregistrés par identifiant et traduits à l'affichage.
 */
export function useProjectForm() {
  const { t } = useI18n()

  const answers = reactive(emptyAnswers())
  /** Question affichée, de 0 à 4. */
  const step = ref(0)
  const status = ref('idle') // 'idle' | 'sending' | 'sent' | 'error'

  const kind = computed(() => NEEDS[answers.need] ?? 'new')
  const detailKey = computed(() => DETAIL[kind.value])
  const focusKey = computed(() => FOCUS[kind.value])

  /** Clé de la question affichée : elle donne aussi ses textes (`contact.<clé>`). */
  const question = computed(
    () => ['need', detailKey.value, focusKey.value, 'timing', 'who'][step.value],
  )
  const options = computed(() =>
    (OPTIONS[question.value] ?? []).map((id) => ({
      id,
      label: t(`contact.${question.value}.options.${id}`),
      selected: Array.isArray(answers[question.value])
        ? answers[question.value].includes(id)
        : answers[question.value] === id,
    })),
  )
  /** Questions à réponse unique : elles passent à la suite toutes seules. */
  const isSingle = computed(() => question.value === 'need' || question.value === 'timing')
  const isFilled = computed(() => {
    const value = answers[question.value]
    return Array.isArray(value) ? value.length > 0 : Boolean(value?.trim())
  })

  const choose = (id) => {
    const key = question.value
    if (!isSingle.value) {
      const list = answers[key]
      answers[key] = list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
      return
    }
    if (key === 'need') return setNeed(id)
    answers[key] = id
  }

  const setNeed = (id) => {
    if (NEEDS[id] !== NEEDS[answers.need]) {
      // On n'efface que ce qui dépend vraiment de la première réponse.
      Object.assign(answers, { site: '', idea: '', ready: [] })
      if (FOCUS[NEEDS[id]] !== FOCUS[NEEDS[answers.need]]) {
        Object.assign(answers, { problems: [], goals: [], uses: [] })
      }
    }
    answers.need = id
  }

  const display = (key) => {
    const value = answers[key]
    if (!OPTIONS[key]) return value.trim()
    // Dans l'ordre des choix affichés, pas dans celui des clics.
    return OPTIONS[key]
      .filter((id) => (Array.isArray(value) ? value.includes(id) : value === id))
      .map((id) => t(`contact.${key}.options.${id}`))
      .join(', ')
  }

  /** Lignes du fichier `votre-projet.json`. */
  const brief = computed(() =>
    [
      ...(answers.brand.trim() ? ['brand'] : []),
      'need',
      detailKey.value,
      focusKey.value,
      'timing',
      'firstName',
    ].map((key) => ({ key: t(`contact.brief.keys.${key}`), value: display(key) })),
  )

  /** Corps de l'e-mail : du texte simple, une réponse par ligne. */
  const mailText = () => {
    const label = (key) => t('contact.mail.line', { label: t(`contact.mail.labels.${key}`) })
    const line = (key) => `${label(key)} ${display(key) || t('contact.mail.empty')}`
    return [
      t('contact.mail.intro'),
      '',
      ...['firstName', 'brand', 'reach'].map(line),
      '',
      ...['need', detailKey.value, focusKey.value, 'timing'].map(line),
      '',
      label('note'),
      answers.note.trim() || t('contact.mail.empty'),
    ].join('\n')
  }

  const send = async () => {
    if (status.value === 'sending') return
    // Piège rempli : soumission automatisée, rien ne part et rien n'est annoncé comme envoyé.
    if (answers.gotcha) return (status.value = 'error')

    status.value = 'sending'
    const reach = answers.reach.trim()
    const who = [answers.brand.trim(), answers.firstName.trim()].filter(Boolean).join(', ')
    try {
      const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: t('contact.mail.subject', { who }),
          // Avec une adresse e-mail, « Répondre » écrit directement au visiteur.
          ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reach) ? { email: reach } : {}),
          message: mailText(),
          _gotcha: answers.gotcha,
        }),
        signal: AbortSignal.timeout(SEND_TIMEOUT),
      })
      status.value = response.ok ? 'sent' : 'error'
    } catch {
      status.value = 'error'
    }
  }

  const reset = () => {
    Object.assign(answers, emptyAnswers())
    step.value = 0
    status.value = 'idle'
  }

  return {
    answers,
    step,
    status,
    question,
    options,
    isSingle,
    isFilled,
    choose,
    setNeed,
    brief,
    display,
    send,
    reset,
  }
}
