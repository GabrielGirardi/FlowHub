import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './en.json'

/** O texto em português é a própria chave; só o inglês precisa de dicionário. */
i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'pt',
  fallbackLng: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
})

export default i18n
