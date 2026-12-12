// Vercel Function: POST /api/chat. Logika ada di server/chat/ agar tidak setiap file
// di folder api/ menjadi function terpisah.
import { handleChat } from '../server/chat/index.js'

export default {
  fetch: handleChat,
}
