import { describe, expect, it } from 'vitest'
import { stepLines } from '@/ai/steps'
import { matchRule } from '@/ai/rules'
import { withoutThinking } from '@/ai/engine'
import { dayOffset, today } from '@/lib/dates'
import { createTask, parseTask, planDay } from '@/store/tasks'
import { nextInterval } from '@/store/cards'

describe('parseTask', () => {
  it('lê prioridade, tema, sessões e dia', () => {
    expect(parseTask('Ligar para a gráfica ! #marca 2x amanhã')).toMatchObject({
      title: 'Ligar para a gráfica', priority: true, tag: 'marca', sessions: 2, day: dayOffset(1),
    })
  })
  it('não confunde pontuação e palavras parecidas com atalhos', () => {
    expect(parseTask('Comprar pão! Falar do 10x e do C# amanhecer')).toMatchObject({
      title: 'Comprar pão! Falar do 10x e do C# amanhecer', priority: false, tag: '', sessions: 1, day: today(),
    })
  })
  it('ignora texto sem título', () => {
    expect(parseTask('  ! #tema ')).toBeNull()
  })
})

it('planDay põe prioridade, depois o que já começou, depois o mais curto, sem as futuras', () => {
  const tasks = [
    createTask('longa', { sessions: 3 }), createTask('curta'), createTask('começada', { status: 'doing', sessions: 4 }),
    createTask('prioridade', { priority: true, sessions: 5 }), createTask('futura', { day: dayOffset(1), priority: true }),
  ]
  expect(planDay(tasks).map(task => task.title)).toEqual(['prioridade', 'começada', 'curta', 'longa'])
})

it('stepLines aproveita só as linhas da lista', () => {
  expect(stepLines('Claro! Aqui vai:\n1. **Abrir** o arquivo\n2) Editar\n- Salvar\nBoa sorte')).toEqual(['Abrir o arquivo', 'Editar', 'Salvar'])
})

it('withoutThinking esconde o raciocínio, mesmo incompleto', () => {
  expect(withoutThinking('<think>hum</think>\n\nOi')).toBe('Oi')
  expect(withoutThinking('<think>ainda pens')).toBe('')
})

it('matchRule só captura pedidos claros', () => {
  expect(matchRule('Planeje meu dia')).toBe('plan')
  expect(matchRule('Como foi minha semana?')).toBe('week')
  expect(matchRule('Qual a melhor hora do dia para estudar?')).toBeNull()
})

it('o intervalo do card cresce ao acertar e zera ao errar', () => {
  expect([0, 2, 4].map(days => nextInterval(days, 'knew'))).toEqual([2, 4, 9])
  expect(nextInterval(9, 'missed')).toBe(0)
})
