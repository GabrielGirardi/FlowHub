import { msg } from '@/lib/i18nMark'
import type { ProfileId } from '@/profiles'

export interface Prompt {
  profile: ProfileId
  name: string
  /** Campos entre chaves viram inputs. */
  text: string
}

export const PROMPTS: Prompt[] = [
  { profile: 'dev', name: msg('Revisar um código'), text: msg('Revise este código como alguém experiente em {linguagem}. Aponte erros, casos de borda e nomes confusos, do mais grave ao menos grave.\n\n{código}') },
  { profile: 'dev', name: msg('Entender um erro'), text: msg('Estou com este erro em {tecnologia}:\n\n{erro}\n\nExplique a causa provável e o que devo checar primeiro.') },
  { profile: 'design', name: msg('Criticar uma tela'), text: msg('Vou descrever uma tela de {produto}. Critique hierarquia, clareza e acessibilidade e sugira três mudanças, da mais importante à menos.\n\n{descrição}') },
  { profile: 'design', name: msg('Direções visuais'), text: msg('Sugira três direções visuais bem diferentes para {projeto}, voltado a {público}. Para cada uma: cores em hex, tipografia e o que evitar.') },
  { profile: 'study', name: msg('Me explique e me teste'), text: msg('Explique {assunto} para quem está no nível {nível}. Depois faça cinco perguntas, uma por vez, e corrija as minhas respostas.') },
  { profile: 'study', name: msg('Plano de estudos'), text: msg('Monte um plano para eu aprender {assunto} em {prazo}, com {tempo} por dia. Inclua revisões.') },
  { profile: 'content', name: msg('Ganchos para um vídeo'), text: msg('Escreva dez aberturas de até 12 palavras para um vídeo sobre {tema}, para {público}. Sem exagero e sem promessa falsa.') },
  { profile: 'content', name: msg('Um texto, várias redes'), text: msg('Transforme este texto em um post de LinkedIn, uma legenda de Instagram e um roteiro de 30 segundos:\n\n{texto}') },
  { profile: 'business', name: msg('Preparar uma reunião'), text: msg('Tenho uma reunião com {pessoas} sobre {assunto}. Monte uma pauta de {duração} que termine em decisão.') },
  { profile: 'business', name: msg('Responder com firmeza'), text: msg('Responda esta mensagem com educação e firmeza. Quero que fique claro que {ponto}.\n\n{mensagem}') },
  { profile: 'personal', name: msg('Organizar a semana'), text: msg('Tenho estas tarefas: {tarefas}. Distribua na semana considerando que rendo mais {período}.') },
  { profile: 'personal', name: msg('Decidir entre opções'), text: msg('Estou em dúvida entre {opções}. Faça até quatro perguntas e depois recomende uma.') },
]

export const promptFields = (text: string) => [...new Set([...text.matchAll(/\{([^}]+)\}/g)].map(match => match[1]))]

export const fillPrompt = (text: string, values: Record<string, string>) =>
  text.replace(/\{([^}]+)\}/g, (field, name) => values[name]?.trim() || field)
