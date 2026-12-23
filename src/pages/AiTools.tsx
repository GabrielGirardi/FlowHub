import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { msg } from '@/lib/i18nMark'

const GROUPS = { all: msg('Todas'), chat: msg('Conversa'), code: msg('Código'), image: msg('Imagem'), audio: msg('Áudio'), research: msg('Pesquisa'), automation: msg('Automação') }
type Group = keyof typeof GROUPS

const TOOLS: { name: string; url: string; use: string; groups: Group[] }[] = [
  { name: 'Claude', url: 'https://claude.ai', use: msg('Escrita longa, código e análise'), groups: ['chat', 'code'] },
  { name: 'ChatGPT', url: 'https://chatgpt.com', use: msg('Conversa geral e imagens'), groups: ['chat', 'image'] },
  { name: 'Perplexity', url: 'https://www.perplexity.ai', use: msg('Pesquisa com fontes'), groups: ['research'] },
  { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', use: msg('Código dentro do editor'), groups: ['code'] },
  { name: 'v0', url: 'https://v0.dev', use: msg('Telas a partir de descrição'), groups: ['code', 'image'] },
  { name: 'Lovable', url: 'https://lovable.dev', use: msg('Aplicativo web conversando'), groups: ['code'] },
  { name: 'Midjourney', url: 'https://www.midjourney.com', use: msg('Imagens e direção de arte'), groups: ['image'] },
  { name: 'ElevenLabs', url: 'https://elevenlabs.io', use: msg('Voz e narração'), groups: ['audio'] },
  { name: 'Hugging Face', url: 'https://huggingface.co', use: msg('Modelos abertos'), groups: ['code', 'research'] },
  { name: 'Zapier', url: 'https://zapier.com', use: msg('Ligar aplicativos entre si'), groups: ['automation'] },
]

export default function AiTools() {
  const { t } = useTranslation()
  const [group, setGroup] = useState<Group>('all')
  return (
    <div className="page">
      <PageHead title={t('Ferramentas de IA')} hint={t('Escolha pelo que você precisa fazer.')} />
      <div className="mb-4 flex flex-wrap gap-2">{(Object.keys(GROUPS) as Group[]).map(id => <button key={id} type="button" className="chip" aria-pressed={id === group} onClick={() => setGroup(id)}>{t(GROUPS[id])}</button>)}</div>
      {TOOLS.filter(tool => group === 'all' || tool.groups.includes(group)).map(tool => (
        <a key={tool.name} href={tool.url} target="_blank" rel="noopener" className="group flex min-h-16 items-center gap-3 border-b border-line py-2">
          <b className="w-[min(38%,200px)]">{tool.name}</b><span className="flex-1 text-muted">{t(tool.use)}</span>
          <ArrowUpRight className="size-5 flex-none text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      ))}
    </div>
  )
}
