import { msg } from '@/lib/i18nMark'
import type { ToolId } from '@/tools'

interface Profile {
  name: string
  short: string
  hint: string
  tools: ToolId[]
  starters: string[]
}

export const PROFILES = {
  dev: {
    name: msg('Programo'), short: msg('Programação'), hint: msg('Código, APIs, deploy'),
    tools: ['tarefas', 'foco', 'notas', 'assistente', 'prompts', 'snippets', 'json', 'dados', 'checklists', 'noticias'],
    starters: [msg('Escolher o bug mais chato da semana'), msg('Revisar um PR parado'), msg('Escrever um teste que falta')],
  },
  design: {
    name: msg('Faço design'), short: msg('Design'), hint: msg('Interfaces, marcas, peças'),
    tools: ['tarefas', 'foco', 'notas', 'cores', 'tipografia', 'assistente', 'prompts', 'checklists'],
    starters: [msg('Fechar uma paleta de cores'), msg('Desenhar os estados vazios'), msg('Conferir o contraste dos textos')],
  },
  study: {
    name: msg('Estudo'), short: msg('Estudo'), hint: msg('Aulas, provas, idiomas'),
    tools: ['tarefas', 'foco', 'flashcards', 'notas', 'assistente', 'prompts', 'videos'],
    starters: [msg('Revisar a última aula'), msg('Criar cinco flashcards'), msg('Resolver uma lista de exercícios')],
  },
  content: {
    name: msg('Crio conteúdo'), short: msg('Conteúdo'), hint: msg('Posts, vídeos, textos'),
    tools: ['tarefas', 'foco', 'notas', 'contador', 'prompts', 'assistente', 'ferramentas-ia', 'videos'],
    starters: [msg('Escrever um roteiro curto'), msg('Anotar dez ideias de post'), msg('Responder os comentários')],
  },
  business: {
    name: msg('Cuido de um time ou negócio'), short: msg('Negócios'), hint: msg('Clientes, prazos, reuniões'),
    tools: ['tarefas', 'foco', 'notas', 'assistente', 'prompts', 'checklists', 'moedas'],
    starters: [msg('Enviar uma proposta pendente'), msg('Preparar a próxima reunião'), msg('Conferir as contas do mês')],
  },
  personal: {
    name: msg('Só quero me organizar'), short: msg('Vida pessoal'), hint: msg('Casa, hábitos, rotina'),
    tools: ['tarefas', 'foco', 'notas', 'agua', 'moedas', 'videos'],
    starters: [msg('Marcar uma consulta'), msg('Organizar a mesa'), msg('Separar os documentos do carro')],
  },
} satisfies Record<string, Profile>

export type ProfileId = keyof typeof PROFILES
export const PROFILE_IDS = Object.keys(PROFILES) as ProfileId[]

interface Struggle {
  name: string
  hint: string
  focus: number
  rest: number
}

export const STRUGGLES = {
  starting: { name: msg('Começar'), hint: msg('Sessões de 15 minutos, para vencer a inércia'), focus: 15, rest: 3 },
  distraction: { name: msg('Não me distrair'), hint: msg('Sessões de 50 minutos, com som de chuva à mão'), focus: 50, rest: 10 },
  forgetting: { name: msg('Lembrar de tudo'), hint: msg('Sessões de 25 minutos e assistente no topo do menu'), focus: 25, rest: 5 },
  breaks: { name: msg('Fazer pausas'), hint: msg('Sessões de 25 minutos e água no menu'), focus: 25, rest: 8 },
} satisfies Record<string, Struggle>

export type StruggleId = keyof typeof STRUGGLES
export const STRUGGLE_IDS = Object.keys(STRUGGLES) as StruggleId[]

export function menuFor(profiles: ProfileId[], struggle: StruggleId | null): ToolId[] {
  const chosen: ProfileId[] = profiles.length ? profiles : ['personal']
  const menu = [...new Set(chosen.flatMap((id): ToolId[] => PROFILES[id].tools))]
  if (struggle === 'forgetting') return ['assistente', ...menu.filter(id => id !== 'assistente')]
  if (struggle === 'breaks' && !menu.includes('agua')) menu.splice(2, 0, 'agua')
  return menu
}

export const CHECKLIST_TEMPLATES = [
  {
    name: msg('Subir para produção'),
    items: [msg('Rodar todos os testes'), msg('Conferir erros no console'), msg('Testar em outros navegadores'), msg('Testar no celular'), msg('Conferir formulários'), msg('Conferir SEO e desempenho'), msg('Combinar como voltar atrás')],
  },
  {
    name: msg('Entregar um design'),
    items: [msg('Nomear camadas e páginas'), msg('Desenhar vazio, erro e carregando'), msg('Conferir contraste dos textos'), msg('Exportar em todas as resoluções'), msg('Escrever as regras de espaçamento')],
  },
  {
    name: msg('Publicar um conteúdo'),
    items: [msg('Reler o título em voz alta'), msg('Conferir nomes e fontes'), msg('Escrever a legenda'), msg('Pôr texto alternativo nas imagens'), msg('Reservar um tempo para os comentários')],
  },
]
