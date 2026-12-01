export type ReplyLang = 'en' | 'ru' | 'kk'

const KK_LETTERS = /[ӘәІіҢңҒғҮүҰұҚқӨөҺһ]/
const CYRILLIC_WORD = /[\u0400-\u04ff]+/g
const ASCII_WORD_RUN = /\b(?:[a-zA-Z]{2,}\s+){2,}[a-zA-Z]{2,}\b/

const CYRILLIC_FLOOR_CHARS = 15
const CYRILLIC_FLOOR_WORDS = 2
const LEAK_RATIO = 0.12

function countScripts(text: string): { latin: number; cyr: number; hasKk: boolean } {
  let latin = 0
  let cyr = 0
  let hasKk = false
  for (const c of text) {
    if (!/\p{L}/u.test(c)) continue
    if (c >= '\u0400' && c <= '\u04ff') {
      cyr += 1
      if (KK_LETTERS.test(c)) hasKk = true
    } else if (c <= '\u007f' && /[A-Za-z]/.test(c)) {
      latin += 1
    }
  }
  return { latin, cyr, hasKk }
}

/** Language of the current message. Null when there are no letters. */
export function detectIntentLanguage(text: string): ReplyLang | null {
  const { latin, cyr, hasKk } = countScripts(text || '')
  const total = latin + cyr
  if (total === 0) return null
  const cyrWords = (text.match(CYRILLIC_WORD) || []).length
  if (hasKk && cyr >= CYRILLIC_FLOOR_WORDS) return 'kk'
  if (cyr >= CYRILLIC_FLOOR_CHARS || cyrWords >= CYRILLIC_FLOOR_WORDS) return 'ru'
  if (cyr > latin) return 'ru'
  if (latin > 0 && cyr === 0) return 'en'
  if (latin >= cyr) return 'en'
  return 'ru'
}

/** Intent of this message wins. UI locale is only the fallback. */
export function resolveReplyLanguage(
  text: string,
  uiLocale: string | null | undefined
): ReplyLang {
  const intent = detectIntentLanguage(text)
  if (intent) return intent
  const loc = (uiLocale || '').toLowerCase().slice(0, 2)
  if (loc === 'ru' || loc === 'kk' || loc === 'en') return loc
  return 'en'
}

/** True when the model answered in a different script than the reply language. */
export function replyScriptMismatches(response: string, lang: ReplyLang): boolean {
  const stripped = (response || '').trim()
  if (!stripped) return false
  const { latin, cyr, hasKk } = countScripts(stripped)
  const total = latin + cyr
  if (total === 0) return false
  if (lang === 'en') {
    const cyrWords = (stripped.match(CYRILLIC_WORD) || []).length
    if (hasKk && cyr >= 4) return true
    if (cyr >= CYRILLIC_FLOOR_CHARS || cyrWords >= CYRILLIC_FLOOR_WORDS) return true
    return cyr / total > LEAK_RATIO
  }
  if (lang === 'ru' || lang === 'kk') {
    if (ASCII_WORD_RUN.test(stripped)) return true
    return latin / total > LEAK_RATIO
  }
  return false
}

const LOCK_MARK = '\n\n[daisy-lang]'

export function languageLockSuffix(lang: ReplyLang): string {
  if (lang === 'ru') {
    return `${LOCK_MARK} Ответь только на русском. Без английских фраз.`
  }
  if (lang === 'kk') {
    return `${LOCK_MARK} Тек қазақша жауап бер.`
  }
  return `${LOCK_MARK} Reply in English only. Do not use Russian, Kazakh, or Cyrillic.`
}

export function hasLanguageLock(text: string): boolean {
  return text.includes(LOCK_MARK)
}
