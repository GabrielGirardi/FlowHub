import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion'
import { ArrowDown, ArrowUp, Download, GripVertical, Plus, RotateCcw, Upload, X } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { ThemePicker } from '@/components/ThemePicker'
import { msg } from '@/lib/i18nMark'
import { menuFor, PROFILE_IDS, PROFILES, type ProfileId } from '@/profiles'
import { themeOf } from '@/scene/themes'
import { downloadData, restoreBackup, update, updateWithUndo, useApp } from '@/store/store'
import type { Language } from '@/store/types'
import { TOOL_IDS, toolOf, type ToolId } from '@/tools'

const SIZES: [number, string][] = [[15, msg('Menor')], [16, msg('Normal')], [18, msg('Maior')], [20, msg('Bem maior')]]
const setMenu = (menu: ToolId[]) => update(draft => { draft.menu = menu })

function MenuRow({ id, index, menu }: { id: ToolId; index: number; menu: ToolId[] }) {
  const { t } = useTranslation()
  const controls = useDragControls()
  const { icon: Icon, name } = toolOf(id)
  const shift = (by: number) => {
    const next = menu.filter(other => other !== id)
    next.splice(index + by, 0, id)
    setMenu(next)
  }
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} whileDrag={{ scale: 1.02, boxShadow: '0 10px 28px rgb(0 0 0 / .2)' }} className="relative flex items-center border-b border-line bg-bg">
      <button type="button" className="icon-btn cursor-grab touch-none" aria-label={t('Arrastar {{tool}}', { tool: t(name) })} onPointerDown={event => controls.start(event)}><GripVertical /></button>
      <Icon className="mr-2.5 size-5 flex-none" /><b className="min-w-0 flex-1 truncate">{t(name)}</b>
      <button type="button" className="icon-btn max-[420px]:hidden" disabled={index === 0} aria-label={t('Subir {{tool}}', { tool: t(name) })} onClick={() => shift(-1)}><ArrowUp /></button>
      <button type="button" className="icon-btn max-[420px]:hidden" disabled={index === menu.length - 1} aria-label={t('Descer {{tool}}', { tool: t(name) })} onClick={() => shift(1)}><ArrowDown /></button>
      <button type="button" className="icon-btn" aria-label={t('Tirar {{tool}}', { tool: t(name) })} onClick={() => updateWithUndo(t('Tirada do menu'), draft => { draft.menu = draft.menu.filter(other => other !== id) })}><X /></button>
    </Reorder.Item>
  )
}

export default function Customize() {
  const { t } = useTranslation()
  const state = useApp()
  const { menu, profiles } = state
  const file = useRef<HTMLInputElement>(null)
  const available = TOOL_IDS.filter(id => !menu.includes(id))

  const toggleProfile = (id: ProfileId) => updateWithUndo(t('Menu refeito'), draft => {
    draft.profiles = profiles.includes(id) ? profiles.filter(other => other !== id) : [...profiles, id]
    draft.menu = menuFor(draft.profiles, draft.struggle)
  })

  return (
    <div className="page grid gap-12">
      <section>
        <PageHead title={t('Personalizar')} />
        <h2 className="mb-3">{t('Paisagem')}</h2>
        <ThemePicker value={state.theme} onPick={theme => update(draft => { draft.theme = theme; draft.accent = null })} className="grid-cols-2 min-[561px]:grid-cols-3 min-[1150px]:grid-cols-6" />
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="flex items-center gap-2.5"><input type="color" value={state.accent ?? themeOf(state.theme).accent} onChange={event => update(draft => { draft.accent = event.target.value })} />{t('Cor de destaque')}</label>
          {state.accent && <button type="button" className="btn small" onClick={() => update(draft => { draft.accent = null })}>{t('Voltar à cor do tema')}</button>}
          <label className="flex items-center gap-2.5">{t('Texto')}<select className="field !w-auto" value={state.textSize} onChange={event => update(draft => { draft.textSize = Number(event.target.value) })}>{SIZES.map(([size, name]) => <option key={size} value={size}>{t(name)}</option>)}</select></label>
          <label className="flex items-center gap-2.5">{t('Idioma')}<select className="field !w-auto" value={state.language} onChange={event => update(draft => { draft.language = event.target.value as Language })}><option value="pt">Português</option><option value="en">English</option></select></label>
        </div>
      </section>

      <div className="grid gap-10 min-[900px]:grid-cols-2">
        <section>
          <h2>{t('No seu menu')}</h2>
          <p className="mt-1 mb-2 text-muted">{t('Arraste para ordenar. As três primeiras aparecem no celular.')}</p>
          <Reorder.Group axis="y" values={menu} onReorder={setMenu}>
            {menu.map((id, index) => <MenuRow key={id} id={id} index={index} menu={menu} />)}
          </Reorder.Group>
        </section>
        <section>
          <h2>{t('Disponíveis')}</h2>
          <p className="mt-1 mb-2 text-muted">{t('Ficam guardadas aqui e na busca.')}</p>
          <AnimatePresence initial={false}>
            {available.map(id => {
              const { icon: Icon, name, hint } = toolOf(id)
              return (
                <motion.div key={id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3 border-b border-line py-1.5">
                  <Icon className="size-5 flex-none" /><div className="min-w-0 flex-1"><b>{t(name)}</b><div className="text-[.9rem] text-muted">{t(hint)}</div></div>
                  <button type="button" className="btn small" aria-label={t('Adicionar {{tool}}', { tool: t(name) })} onClick={() => setMenu([...menu, id])}><Plus /></button>
                </motion.div>
              )
            })}
          </AnimatePresence>
          {!available.length && <p>{t('Tudo já está no menu.')}</p>}
        </section>
      </div>

      <section className="grid gap-4">
        <h2>{t('Você')}</h2>
        <label className="label max-w-[340px]">{t('Nome')}<input className="field" value={state.name} autoComplete="given-name" onChange={event => update(draft => { draft.name = event.target.value })} /></label>
        <div className="flex flex-wrap gap-2">{PROFILE_IDS.map(id => <button key={id} type="button" className="chip" aria-pressed={profiles.includes(id)} onClick={() => toggleProfile(id)}>{t(PROFILES[id].name)}</button>)}</div>
        <p className="text-muted">{t('Mudar aqui remonta o menu com o recomendado. Suas tarefas e notas ficam.')}</p>
        <button type="button" className="btn justify-self-start" onClick={() => update(draft => { draft.onboarded = false })}><RotateCcw />{t('Refazer as boas-vindas')}</button>
      </section>

      <section className="grid gap-4">
        <h2>{t('Seus dados')}</h2>
        <p className="max-w-[62ch] text-muted">{t('Tudo fica salvo só neste navegador. Baixe uma cópia para trocar de aparelho ou não perder nada ao limpar o navegador.')}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={downloadData}><Download />{t('Baixar cópia')}</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}><Upload />{t('Restaurar cópia')}</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={async event => {
            const input = event.target
            const text = await input.files?.[0]?.text()
            input.value = ''
            if (text && !restoreBackup(text)) toast.error(t('Esse arquivo não é uma cópia do FlowHub.'))
          }} />
        </div>
      </section>
    </div>
  )
}
