import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { useSize } from '@/lib/hooks'
import { BLEED, buildings, MAX_TREES, ridgePath, riverPath, sunSpot, treeSpot } from './geometry'
import { themeOf, type Theme, type ThemeId } from './themes'

const CANOPY = 'M0-46C13-46 17-31 14-22C11-12-11-12-14-22C-17-31-13-46 0-46'
const SHADE = 'M0-46C13-46 17-31 14-22C12-15 4-14 1-14C9-24 7-38 0-46'

export function TreeShape({ color }: { color: string }) {
  return (
    <>
      <path d="M-2 0h4v-14h-4z" fill={color} />
      <path d={CANOPY} fill={color} />
      <path d={SHADE} fill="#000" opacity=".16" />
    </>
  )
}

function Trees({ count, width, height, theme }: { count: number; width: number; height: number; theme: Theme }) {
  const [settled, setSettled] = useState(count)
  const [shaken, setShaken] = useState<Record<number, number>>({})
  useEffect(() => {
    const id = setTimeout(() => setSettled(count), 1200)
    return () => clearTimeout(id)
  }, [count])
  const alternate = theme.ridges[2] === theme.tree ? theme.ridges[1] : theme.tree
  return Array.from({ length: Math.min(count, MAX_TREES) }, (_, i) => {
    const { x, y, scale } = treeSpot(i, width, height)
    return (
      <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale.toFixed(2)})`}>
        <g className={i >= settled ? 'tree-new' : undefined}>
          <g
            key={shaken[i] ?? 0}
            className={shaken[i] ? 'tree-shake' : undefined}
            onClick={() => setShaken(now => ({ ...now, [i]: (now[i] ?? 0) + 1 }))}
          >
            <TreeShape color={i % 2 ? theme.tree : alternate} />
          </g>
        </g>
      </g>
    )
  })
}

function City({ layer, width, height, theme, lit }: { layer: number; width: number; height: number; theme: Theme; lit: number }) {
  const blocks = useMemo(() => buildings(layer, width, height), [layer, width, height])
  let index = 0
  return blocks.map(block => (
    <g key={block.x}>
      <path d={`M${block.x} ${height + BLEED}V${block.y}h${block.width * 0.86}V${height + BLEED}z`} fill={theme.ridges[layer]} />
      {block.windows.map(pane => {
        // Espalha as janelas acesas pelas sessões, em vez de encher um prédio por vez.
        const order = (index++ * 7) % 90
        const on = pane.lit || (layer === 2 && order < lit)
        return (
          <rect
            key={`${pane.x}-${pane.y}`} x={pane.x} y={pane.y} width={block.width * 0.11} height={block.width * 0.13}
            fill={on ? theme.sun : '#fff'} opacity={on ? 0.95 : 0.07} className="window"
          />
        )
      })}
    </g>
  ))
}

const Stars = memo(({ width, height }: { width: number; height: number }) => [0, 1, 2].map(group => (
  <svg key={group} className="layer twinkle" style={{ animationDelay: `${group * -1.7}s` }}>
    {Array.from({ length: Math.ceil(width / 48) }, (_, n) => n * 3 + group).map(i => (
      <circle key={i} cx={(i * 137.5) % width} cy={(i * 71.3) % (height * 0.5)} r={i % 4 ? 1 : 1.8} fill="#fff" opacity={0.35 + (i % 5) * 0.12} />
    ))}
  </svg>
)))

const Clouds = memo(() => [0, 1, 2].map(i => (
  <svg key={i} viewBox="0 0 160 50" className="cloud" style={{ '--i': i } as CSSProperties}>
    <path d="M22 44a14 14 0 0 1 0-28c4-15 30-20 40-6c14-9 32 0 32 12c18-6 34 2 34 12s-8 10-14 10z" fill="#fff" />
  </svg>
)))

const Birds = memo(({ color }: { color: string }) => (
  <svg viewBox="0 0 120 40" className="birds" style={{ color }}>
    {[[18, 24, 1], [48, 12, 0.8], [74, 26, 0.7], [98, 14, 0.6]].map(([x, y, scale], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
        <path className="wing" style={{ animationDelay: `${i * -0.19}s` }} d="M-10-4Q-5-9 0 0Q5-9 10-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    ))}
  </svg>
))

function Celebration({ color }: { color: string }) {
  return Array.from({ length: 16 }, (_, i) => (
    <motion.span
      key={i} className="leaf" style={{ background: color, left: `${12 + ((i * 37) % 76)}%` }}
      initial={{ opacity: 0, y: 0, rotate: 0 }}
      animate={{ opacity: [0, 1, 1, 0], y: -90 - (i % 5) * 34, x: ((i % 7) - 3) * 24, rotate: 200 + i * 40 }}
      transition={{ duration: 2.2 + (i % 4) * 0.3, delay: (i % 6) * 0.08, ease: 'easeOut' }}
    />
  ))
}

interface SceneProps {
  theme: ThemeId
  progress: number
  sessions: number
  running?: boolean
  className?: string
  children?: ReactNode
}

export function Scene({ theme: id, progress, sessions, running = false, className = '', children }: SceneProps) {
  const theme = themeOf(id)
  const ref = useRef<HTMLElement>(null)
  const { width, height } = useSize(ref)
  const previous = useRef(sessions)
  const [party, setParty] = useState(0)

  useEffect(() => {
    if (sessions > previous.current) setParty(now => now + 1)
    previous.current = sessions
  }, [sessions])

  const parallax = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !ref.current) return
    const box = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--px', ((event.clientX - box.left) / box.width - 0.5).toFixed(3))
  }

  const sun = sunSpot(progress, width, height)
  const radius = Math.min(height * 0.115, width * 0.085)
  const hills = theme.skyline === 'hills'

  return (
    <section
      ref={ref} onPointerMove={parallax} className={`scene ${className}`}
      style={{ background: `linear-gradient(${theme.skyTop}, ${theme.skyBottom} 62%)`, color: theme.onSky }}
    >
      {width > 0 && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {theme.dark && <Stars width={width} height={height} />}
          <div className="sun" style={{ transform: `translate(${sun.x}px, ${sun.y}px)` }}>
            <i className="halo" style={{ width: radius * 3.1, height: radius * 3.1, background: theme.sun }} />
            <i style={{ width: radius * 2, height: radius * 2, background: theme.sun }} />
          </div>
          {!theme.dark && <Clouds />}
          {running && !theme.dark && <Birds color={theme.onSky} />}
          {[0, 1, 2].map(layer => (
            <svg key={layer} className="layer ridge" style={{ '--depth': layer + 1 } as CSSProperties}>
              {hills
                ? <path d={ridgePath(layer, width, height)} fill={theme.ridges[layer]} />
                : <City layer={layer} width={width} height={height} theme={theme} lit={sessions * 3} />}
              {hills && layer === 2 && (
                <>
                  <path d={riverPath(width, height)} fill={theme.water} />
                  <Trees count={sessions} width={width} height={height} theme={theme} />
                </>
              )}
            </svg>
          ))}
          {party > 0 && <div key={party} className="absolute inset-x-0 bottom-[18%]"><Celebration color={hills ? theme.tree : theme.sun} /></div>}
        </div>
      )}
      {children}
    </section>
  )
}

/** Miniatura parada, para escolher o tema. */
export const ScenePreview = memo(({ theme: id }: { theme: ThemeId }) => {
  const theme = themeOf(id)
  const [width, height] = [240, 130]
  const sun = sunSpot(0.4, width * 2.7, height)
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block w-full">
      <defs>
        <linearGradient id={`sky-${id}`} x2="0" y2="1">
          <stop stopColor={theme.skyTop} />
          <stop offset=".62" stopColor={theme.skyBottom} />
        </linearGradient>
      </defs>
      <rect width={width} height={height} fill={`url(#sky-${id})`} />
      <circle cx={width * 0.74} cy={sun.y + 14} r="15" fill={theme.sun} />
      {[0, 1, 2].map(layer => theme.skyline === 'city'
        ? <City key={layer} layer={layer} width={width} height={height} theme={theme} lit={20} />
        : <path key={layer} d={ridgePath(layer, width, height)} fill={theme.ridges[layer]} />)}
      {theme.skyline === 'hills' && (
        <>
          <path d={riverPath(width, height)} fill={theme.water} />
          <Trees count={5} width={width} height={height} theme={theme} />
        </>
      )}
    </svg>
  )
})
