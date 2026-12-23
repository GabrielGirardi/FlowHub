import i18n from '@/i18n'
import { msg } from '@/lib/i18nMark'
import type { Task } from '@/store/types'
import { ask, engineStatus, type EngineStatus } from './engine'
import { splitsWell } from './models'

const TEMPLATES: [RegExp, string[]][] = [
  [/roteiro|escrev|texto|post|artigo|redaç|proposta|writ|script|draft|proposal/i, [msg('Listar os três pontos principais'), msg('Rascunhar sem corrigir'), msg('Cortar o que sobra'), msg('Revisar em voz alta')]],
  [/erro|bug|corrig|fix/i, [msg('Reproduzir o problema'), msg('Achar onde começa'), msg('Corrigir a causa'), msg('Criar um teste para não voltar')]],
  [/teste|\bpr\b|código|\bapi\b|test|code/i, [msg('Ler o que já existe'), msg('Fazer a menor versão que funciona'), msg('Testar os casos de borda'), msg('Pedir revisão')]],
  [/revis|estud|cap[ií]tulo|exerc|prova|card|study|exam/i, [msg('Ler por cima e marcar dúvidas'), msg('Explicar com as suas palavras'), msg('Fazer cinco exercícios'), msg('Criar cards do que errou')]],
  [/paleta|desenh|ícone|design|tela|contraste|palette|icon|screen/i, [msg('Juntar três referências'), msg('Fazer duas versões rápidas'), msg('Escolher uma e refinar'), msg('Conferir contraste e tamanhos')]],
  [/reuni|cliente|contas|meeting|client/i, [msg('Escrever o resultado esperado'), msg('Juntar os números'), msg('Montar a pauta'), msg('Enviar antes')]],
]
const GENERIC = [msg('Definir o que é pronto'), msg('Fazer a parte de 5 minutos'), msg('Avançar uma sessão'), msg('Conferir e fechar')]

export const templateSteps = (title: string) =>
  (TEMPLATES.find(([pattern]) => pattern.test(title))?.[1] ?? GENERIC).map(step => i18n.t(step))

export const stepLines = (answer: string) =>
  answer.split('\n').map(line => line.match(/^\s*(?:[-*•]|\d+[.)])\s*(.+)$/)?.[1].replace(/\*\*/g, '').trim() ?? '')
    .filter(line => line && line.length <= 120).slice(0, 6)

export const canSplit = (status: EngineStatus) => status.kind === 'ready' && splitsWell(status.model)

/** Usa a IA local completa quando ligada; sem ela, ou se a resposta não servir, usa os modelos prontos. */
export async function splitIntoSteps(task: Pick<Task, 'title' | 'details'>) {
  if (!canSplit(engineStatus())) return templateSteps(task.title)
  const request = i18n.t('Divida esta tarefa em 3 a 5 passos curtos e concretos. Responda só com uma lista numerada.\n\nTarefa: {{task}}', {
    task: `${task.title}\n${task.details}`.trim(),
  })
  try {
    const steps = stepLines(await ask([{ role: 'user', content: request }], () => {}))
    return steps.length >= 2 ? steps : templateSteps(task.title)
  } catch {
    return templateSteps(task.title)
  }
}
