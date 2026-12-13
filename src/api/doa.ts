import { z } from 'zod'
import { apiGetDoa } from './client'
import { DoaSchema } from './schemas'

/** Seluruh doa (±230 item) sekali ambil; cukup kecil untuk dicari di perangkat. */
export const getDoaList = (signal?: AbortSignal) => apiGetDoa('/doa', z.array(DoaSchema), signal)
