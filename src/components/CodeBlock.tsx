import { PrismLight as Highlighter } from 'react-syntax-highlighter'
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go'
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import php from 'react-syntax-highlighter/dist/esm/languages/prism/php'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'

const GRAMMARS = { bash, c, css, go, java, javascript, json, markup, php, python, sql, typescript }
Object.entries(GRAMMARS).forEach(([name, grammar]) => Highlighter.registerLanguage(name, grammar))

export function CodeBlock({ code, language }: { code: string; language: string }) {
  return (
    <Highlighter language={language} style={atomDark} customStyle={{ margin: 0, borderRadius: 12, fontSize: '.88rem', maxHeight: 380, background: '#16181d' }}>
      {code}
    </Highlighter>
  )
}
