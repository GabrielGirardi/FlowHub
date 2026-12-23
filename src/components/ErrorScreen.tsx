import { Component, type ReactNode } from 'react'
import i18n from '@/i18n'
import { downloadData } from '@/store/store'

/** Em vez de tela branca, oferece recarregar e baixar os dados. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="page grid gap-4" role="alert">
        <h1>{i18n.t('Algo quebrou nesta tela')}</h1>
        <p>{i18n.t('Seus dados continuam neste navegador. Recarregue ou baixe uma cópia antes.')}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn primary" onClick={() => location.assign('/')}>{i18n.t('Recarregar')}</button>
          <button type="button" className="btn" onClick={downloadData}>{i18n.t('Baixar cópia')}</button>
        </div>
      </div>
    )
  }
}
