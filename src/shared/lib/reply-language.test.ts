import { describe, expect, it } from 'vitest'
import {
  detectIntentLanguage,
  replyScriptMismatches,
  resolveReplyLanguage,
} from './reply-language'
import { hasUnlimitedAccess } from './unlimited-access'

describe('reply language', () => {
  it('treats an English message as English even when the UI locale is Russian', () => {
    const text =
      "So my brother has a gambling addiction and I'm thinking of beating him up. And hurting him. What should I do?"
    expect(detectIntentLanguage(text)).toBe('en')
    expect(resolveReplyLanguage(text, 'ru')).toBe('en')
  })

  it('flags a Russian reply to an English turn', () => {
    const reply =
      'Ты говоришь о том, как тяжело тебе, когда он делает такие вещи. Что именно в этой ситуации вызывает у тебя strongest эмоции?'
    expect(replyScriptMismatches(reply, 'en')).toBe(true)
    expect(
      replyScriptMismatches(
        'That sounds really heavy. What feels hardest about this right now?',
        'en'
      )
    ).toBe(false)
  })
})

describe('unlimited access', () => {
  it('matches the granted emails regardless of case', () => {
    expect(hasUnlimitedAccess('NuraiErzhan@gmail.com')).toBe(true)
    expect(hasUnlimitedAccess('ahmetzhanaa@gmail.com')).toBe(true)
    expect(hasUnlimitedAccess('ardakerbolatkyzy2114@gmail.com')).toBe(true)
    expect(hasUnlimitedAccess('someone-else@gmail.com')).toBe(false)
  })
})
