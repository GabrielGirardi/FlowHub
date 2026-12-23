import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import {
  AlignLeft, ArrowLeftRight, Bot, Braces, CheckSquare, Code2, Database, Droplet, Layers, LayoutGrid,
  ListTodo, MessageSquareQuote, Newspaper, NotebookPen, Palette, Play, Timer, Type, type LucideIcon,
} from 'lucide-react'
import { msg } from '@/lib/i18nMark'

interface Tool {
  name: string
  hint: string
  icon: LucideIcon
  page: LazyExoticComponent<ComponentType>
}

export const TOOLS = {
  tarefas: { name: msg('Tarefas'), hint: msg('Lista e quadro no mesmo lugar'), icon: ListTodo, page: lazy(() => import('@/pages/Tasks')) },
  foco: { name: msg('Foco'), hint: msg('Timer, sons e seu bosque'), icon: Timer, page: lazy(() => import('@/pages/Focus')) },
  notas: { name: msg('Notas'), hint: msg('Salva enquanto você digita'), icon: NotebookPen, page: lazy(() => import('@/pages/Notes')) },
  agua: { name: msg('Água'), hint: msg('Copos do dia'), icon: Droplet, page: lazy(() => import('@/pages/Water')) },
  assistente: { name: msg('Assistente'), hint: msg('Planeja com as suas tarefas'), icon: Bot, page: lazy(() => import('@/pages/Assistant')) },
  prompts: { name: msg('Prompts'), hint: msg('Modelos prontos para preencher'), icon: MessageSquareQuote, page: lazy(() => import('@/pages/Prompts')) },
  'ferramentas-ia': { name: msg('Ferramentas de IA'), hint: msg('Qual usar para cada coisa'), icon: LayoutGrid, page: lazy(() => import('@/pages/AiTools')) },
  snippets: { name: msg('Snippets'), hint: msg('Código que você repete'), icon: Code2, page: lazy(() => import('@/pages/Snippets')) },
  json: { name: msg('JSON'), hint: msg('Formatar, validar e minificar'), icon: Braces, page: lazy(() => import('@/pages/Json')) },
  dados: { name: msg('Dados de teste'), hint: msg('Pessoas fictícias em JSON ou CSV'), icon: Database, page: lazy(() => import('@/pages/FakeData')) },
  checklists: { name: msg('Checklists'), hint: msg('Deploy, entrega, publicação'), icon: CheckSquare, page: lazy(() => import('@/pages/Checklists')) },
  cores: { name: msg('Cores'), hint: msg('Paletas e contraste'), icon: Palette, page: lazy(() => import('@/pages/Colors')) },
  tipografia: { name: msg('Tipografia'), hint: msg('Escala com CSS pronto'), icon: Type, page: lazy(() => import('@/pages/Typography')) },
  flashcards: { name: msg('Flashcards'), hint: msg('Revisão espaçada'), icon: Layers, page: lazy(() => import('@/pages/Flashcards')) },
  contador: { name: msg('Contador de texto'), hint: msg('Limites de cada rede'), icon: AlignLeft, page: lazy(() => import('@/pages/TextCounter')) },
  moedas: { name: msg('Moedas'), hint: msg('Cotação do dia'), icon: ArrowLeftRight, page: lazy(() => import('@/pages/Currency')) },
  noticias: { name: msg('Notícias'), hint: msg('Hacker News'), icon: Newspaper, page: lazy(() => import('@/pages/News')) },
  videos: { name: msg('Vídeos'), hint: msg('Fila do YouTube'), icon: Play, page: lazy(() => import('@/pages/Videos')) },
} satisfies Record<string, Tool>

export type ToolId = keyof typeof TOOLS
export const TOOL_IDS = Object.keys(TOOLS) as ToolId[]
export const toolOf = (id: ToolId): Tool => TOOLS[id]

/** Endereços da primeira versão, para não quebrar links salvos. */
export const OLD_PATHS: Record<string, string> = {
  todo: 'tarefas', kanban: 'tarefas?ver=quadro', pomodoro: 'foco', lofi: 'foco', notepad: 'notas', search: 'notas',
  'water-reminder': 'agua', 'ai-tools': 'ferramentas-ia', 'deploy-checklist': 'checklists', 'code-snippets': 'snippets',
  'fake-data': 'dados', 'json-formatter': 'json', 'currency-converter': 'moedas', 'tech-news': 'noticias',
  'youtube-player': 'videos', 'internet-search': '', donation: 'apoiar',
}
