import { readableOn } from '@/lib/colors'
import { msg } from '@/lib/i18nMark'

export interface Theme {
  name: string
  dark: boolean
  skyline: 'hills' | 'city'
  bg: string
  ink: string
  muted: string
  soft: string
  line: string
  accent: string
  side: string
  sideInk: string
  skyTop: string
  skyBottom: string
  onSky: string
  sun: string
  ridges: [string, string, string]
  water: string
  tree: string
}

export const THEMES = {
  serra: {
    name: msg('Serra'), dark: false, skyline: 'hills',
    bg: '#ffffff', ink: '#15302b', muted: '#53695f', soft: '#e9f0e8', line: '#d3dfd3', accent: '#d8431f', side: '#123f38', sideInk: '#f2f7ee',
    skyTop: '#f9b98d', skyBottom: '#fde9c4', onSky: '#15302b', sun: '#ee5a2f', ridges: ['#b9cbb0', '#6f9d87', '#1f5a4c'], water: '#5fa9b5', tree: '#123f38',
  },
  litoral: {
    name: msg('Litoral'), dark: false, skyline: 'hills',
    bg: '#ffffff', ink: '#062f3d', muted: '#46656f', soft: '#e2f4f3', line: '#c6e3e3', accent: '#ff6250', side: '#075a73', sideInk: '#f0fcfb',
    skyTop: '#74d2dc', skyBottom: '#fdf1cd', onSky: '#062f3d', sun: '#ffd84d', ridges: ['#a5dcd6', '#38a3ab', '#0b7285'], water: '#b9f0ea', tree: '#ff6250',
  },
  ipe: {
    name: msg('Ipê'), dark: false, skyline: 'hills',
    bg: '#fffdf4', ink: '#35143f', muted: '#6d5373', soft: '#fdf0c4', line: '#eddda2', accent: '#7d2fb0', side: '#46185c', sideInk: '#fff5d1',
    skyTop: '#ffc524', skyBottom: '#ffe88a', onSky: '#35143f', sun: '#fffbe3', ridges: ['#f0a63a', '#cf6a2c', '#7f3726'], water: '#ffd968', tree: '#9a45cf',
  },
  noite: {
    name: msg('Noite'), dark: true, skyline: 'hills',
    bg: '#111631', ink: '#eef0fb', muted: '#a9b0d2', soft: '#1c2347', line: '#303963', accent: '#8fe0cf', side: '#0b0f24', sideInk: '#e6e9f9',
    skyTop: '#141a44', skyBottom: '#54508f', onSky: '#f6f5ff', sun: '#f6efd2', ridges: ['#3f4482', '#282d61', '#151a40'], water: '#6b78bd', tree: '#56a99c',
  },
  cidade: {
    name: msg('Cidade'), dark: true, skyline: 'city',
    bg: '#1c0d26', ink: '#fdeef4', muted: '#c6a4bd', soft: '#2e183b', line: '#4b2b5a', accent: '#ff7aa8', side: '#130719', sideInk: '#fbe6ef',
    skyTop: '#3b1454', skyBottom: '#f0567f', onSky: '#fff3f7', sun: '#ffc78a', ridges: ['#8c2f6d', '#54205a', '#1f0c2b'], water: '#ffc78a', tree: '#ffc78a',
  },
  papel: {
    name: msg('Papel'), dark: false, skyline: 'hills',
    bg: '#ffffff', ink: '#111111', muted: '#5c5c5c', soft: '#f1f1f1', line: '#dcdcdc', accent: '#d9261c', side: '#111111', sideInk: '#ffffff',
    skyTop: '#ffffff', skyBottom: '#ffffff', onSky: '#111111', sun: '#d9261c', ridges: ['#e3e3e3', '#b5b5b5', '#1a1a1a'], water: '#ffffff', tree: '#111111',
  },
} satisfies Record<string, Theme>

export type ThemeId = keyof typeof THEMES
export const THEME_IDS = Object.keys(THEMES) as ThemeId[]
export const themeOf = (id: ThemeId): Theme => THEMES[id] ?? THEMES.serra

export function applyTheme(id: ThemeId, accent: string | null, textSize: number) {
  const theme = themeOf(id)
  const main = accent ?? theme.accent
  const { style } = document.documentElement
  const tokens = {
    bg: theme.bg, ink: theme.ink, muted: theme.muted, soft: theme.soft, line: theme.line,
    side: theme.side, 'side-ink': theme.sideInk, 'on-sky': theme.onSky, tree: theme.tree,
    accent: main, 'accent-ink': readableOn(main),
  }
  for (const [name, value] of Object.entries(tokens)) style.setProperty(`--${name}`, value)
  style.fontSize = `${textSize}px`
  style.colorScheme = theme.dark ? 'dark' : 'light'
}
