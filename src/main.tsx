import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import i18n from './i18n'
import App from './App'
import { ErrorScreen } from './components/ErrorScreen'
import { applyTheme } from './scene/themes'
import { getState } from './store/store'

const { theme, accent, textSize, language } = getState()
applyTheme(theme, accent, textSize)
void i18n.changeLanguage(language)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </StrictMode>,
)
