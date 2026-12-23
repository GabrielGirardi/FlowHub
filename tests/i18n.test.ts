import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import { expect, it } from 'vitest'
import en from '@/i18n/en.json'

const dictionary: Record<string, string> = en
const source = join(process.cwd(), 'src')
const files = readdirSync(source, { recursive: true, encoding: 'utf8' }).filter(name => /\.tsx?$/.test(name))

/** Textos que uma expressão pode valer, seguindo os dois lados de um ternário. */
function literals(node: ts.Expression): string[] {
  if (ts.isStringLiteralLike(node)) return [node.text]
  if (ts.isParenthesizedExpression(node)) return literals(node.expression)
  return ts.isConditionalExpression(node) ? [...literals(node.whenTrue), ...literals(node.whenFalse)] : []
}

function usedTexts() {
  const texts = new Set<string>()
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && node.arguments.length) {
      const name = ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : node.expression.getText()
      if (name === 't' || name === 'msg') literals(node.arguments[0]).forEach(text => texts.add(text))
    }
    ts.forEachChild(node, visit)
  }
  for (const file of files) visit(ts.createSourceFile(file, readFileSync(join(source, file), 'utf8'), ts.ScriptTarget.Latest, true))
  return [...texts]
}

it('todo texto da interface tem tradução em inglês, e não sobra nenhuma', () => {
  const texts = usedTexts()
  expect(texts.filter(text => !dictionary[text])).toEqual([])
  expect(Object.keys(dictionary).filter(text => !texts.includes(text))).toEqual([])
})

it('as traduções usam as mesmas variáveis', () => {
  const variables = (text: string) => [...text.matchAll(/\{\{\w+\}\}/g)].map(match => match[0]).sort()
  expect(Object.entries(dictionary).filter(([pt, english]) => String(variables(pt)) !== String(variables(english)))).toEqual([])
})
