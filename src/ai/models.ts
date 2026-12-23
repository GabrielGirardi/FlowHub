import { msg } from '@/lib/i18nMark'

/** Modelos abertos (Apache 2.0) que rodam no aparelho. Tamanhos medidos no Hugging Face. */
export const MODELS = {
  'Qwen3.5-2B': { name: msg('Completo'), size: '1100 MB' },
  'Qwen3.5-0.8B': { name: msg('Leve'), size: '450 MB' },
}
export type ModelId = keyof typeof MODELS
export const MODEL_IDS = Object.keys(MODELS) as ModelId[]
/** Os passos do modelo leve saem piores que os modelos prontos. */
export const splitsWell = (id: ModelId) => id === 'Qwen3.5-2B'
export const isModel = (id: string | null): id is ModelId => !!id && id in MODELS
