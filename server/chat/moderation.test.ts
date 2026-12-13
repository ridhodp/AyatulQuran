import { containsProfanity } from './moderation.js'

describe('containsProfanity', () => {
  it.each(['dasar goblok', 'G0BL0KKK lu', 'ngentot', 'Tolol!', 'what the fuck'])(
    'menolak "%s"',
    (text) => expect(containsProfanity(text)).toBe(true),
  )

  it.each([
    'Apa hukum memelihara anjing?',
    'Kenapa daging babi haram?',
    'Bagaimana hukuman zina dalam Islam?',
    'Apakah asuransi syariah boleh?',
    'Bagaimana tata cara wudhu?',
    'Ceritakan kisah Nabi Yusuf',
  ])('mengizinkan pertanyaan sah "%s"', (text) => expect(containsProfanity(text)).toBe(false))
})
