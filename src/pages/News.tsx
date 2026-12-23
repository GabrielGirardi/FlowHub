import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Bookmark, RefreshCw } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { msg } from '@/lib/i18nMark'
import { getJson, useRemote } from '@/lib/remote'
import { hostOf } from '@/lib/text'
import { update, useApp } from '@/store/store'
import type { Article } from '@/store/types'

interface Story {
  id: number
  title: string
  url?: string
  score: number
  descendants?: number
}

const API = 'https://hacker-news.firebaseio.com/v0'
const discussion = (id: number | string) => `https://news.ycombinator.com/item?id=${id}`

const loader = (list: string) => async (signal: AbortSignal) => {
  const ids = await getJson<number[]>(`${API}/${list}.json`, signal)
  const stories = await Promise.all(ids.slice(0, 20).map(id => getJson<Story | null>(`${API}/item/${id}.json`, signal)))
  return stories.filter((story): story is Story => !!story?.title)
}

const FEEDS = {
  top: { name: msg('Em alta'), load: loader('topstories') },
  new: { name: msg('Recentes'), load: loader('newstories') },
  best: { name: msg('Melhores'), load: loader('beststories') },
}
type FeedId = keyof typeof FEEDS

function Item({ article, score, comments, index }: { article: Article; score?: number; comments?: number; index: number }) {
  const { t } = useTranslation()
  const saved = useApp().articles.some(other => other.id === article.id)
  return (
    <motion.li className="flex items-center gap-3 border-b border-line" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 12) * 0.025 }}>
      <a href={article.url} target="_blank" rel="noopener" className="flex min-w-0 flex-1 gap-4 py-3">
        {score !== undefined && <b className="big-number w-12 flex-none pt-0.5 text-xl">{score}</b>}
        <span className="min-w-0 wrap-anywhere"><b>{article.title}</b><span className="block text-[.9rem] text-muted">{hostOf(article.url)}{comments !== undefined && `, ${t('comentários: {{n}}', { n: comments })}`}</span></span>
      </a>
      <button type="button" className="icon-btn" aria-pressed={saved} aria-label={saved ? t('Tirar dos salvos') : t('Salvar')} onClick={() => update(draft => {
        draft.articles = saved ? draft.articles.filter(other => other.id !== article.id) : [article, ...draft.articles]
      })}><Bookmark className={saved ? 'fill-accent text-accent' : ''} /></button>
    </motion.li>
  )
}

function Feed({ feed }: { feed: FeedId }) {
  const { t } = useTranslation()
  const { state, reload } = useRemote(FEEDS[feed].load)
  if (state.status === 'loading') return <p className="text-muted">{t('Buscando notícias')}</p>
  if (state.status === 'failed') return <><p className="mb-3">{t('Não consegui carregar as notícias. Confira a internet.')}</p><button type="button" className="btn" onClick={reload}>{t('Tentar de novo')}</button></>
  return (
    <>
      <ul>{state.data.map((story, i) => <Item key={story.id} index={i} score={story.score} comments={story.descendants ?? 0} article={{ id: String(story.id), title: story.title, url: story.url ?? discussion(story.id) }} />)}</ul>
      <button type="button" className="btn mt-5" onClick={reload}><RefreshCw />{t('Atualizar')}</button>
    </>
  )
}

export default function News() {
  const { t } = useTranslation()
  const { articles } = useApp()
  const [tab, setTab] = useState<FeedId | 'saved'>('top')
  return (
    <div className="page">
      <PageHead title={t('Notícias')} hint={t('Direto do Hacker News, em inglês.')} />
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(FEEDS) as FeedId[]).map(id => <button key={id} type="button" className="chip" aria-pressed={tab === id} onClick={() => setTab(id)}>{t(FEEDS[id].name)}</button>)}
        <button type="button" className="chip" aria-pressed={tab === 'saved'} onClick={() => setTab('saved')}>{t('Salvas ({{n}})', { n: articles.length })}</button>
      </div>
      {tab !== 'saved' ? <Feed key={tab} feed={tab} /> : articles.length ? <ul>{articles.map((article, i) => <Item key={article.id} article={article} index={i} />)}</ul> : <p className="text-muted">{t('Nada salvo ainda.')}</p>}
    </div>
  )
}
