/**
 * Saringan cepat sebelum pertanyaan dikirim ke model: menolak kata kasar yang tidak
 * pernah punya arti keagamaan. Sengaja sempit. Kata yang bisa jadi pertanyaan sah
 * (mis. "anjing", "babi", "zina") TIDAK dimasukkan; konteks seperti itu dinilai model
 * lewat system prompt. Ini lapis pertama, bukan satu-satunya.
 */
const PROFANITY = [
  'anjeng',
  'anjir',
  'asu',
  'bajingan',
  'bangsat',
  'bego',
  'bitch',
  'bokep',
  'brengsek',
  'fuck',
  'goblok',
  'jancok',
  'jancuk',
  'jembut',
  'kampret',
  'kontol',
  'lonte',
  'memek',
  'ngentot',
  'ngewe',
  'pantek',
  'shit',
  'tolol',
]

/** "G0bl0kkk" → "goblok": huruf kecil, angka mirip huruf, huruf berulang diringkas. */
const normalize = (word: string) =>
  word
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/[^a-z]/g, '')
    .replace(/(.)\1+/g, '$1')

const BANNED = new Set(PROFANITY.map(normalize))

/** Benar jika ada kata yang persis kata kasar (per kata, jadi "asuransi" tidak kena). */
export const containsProfanity = (text: string) =>
  text.split(/[\s.,!?;:'"()[\]{}<>/\\|-]+/).some((w) => BANNED.has(normalize(w)))
