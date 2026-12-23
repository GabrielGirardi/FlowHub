import { motion } from 'framer-motion'

interface CheckProps {
  checked: boolean
  label: string
  strong?: boolean
  onToggle: () => void
}

export function Check({ checked, label, strong, onToggle }: CheckProps) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} onClick={onToggle} className="grid size-11 flex-none place-items-center">
      <motion.span
        className={`grid size-6 place-items-center rounded-lg ${strong || checked ? 'border-accent' : 'border-muted'} ${checked ? 'bg-accent text-accent-ink' : ''} ${strong ? 'border-3' : 'border-2'}`}
        animate={{ scale: checked ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.3 }}
      >
        <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[3.4]" strokeLinecap="round" strokeLinejoin="round">
          <motion.path d="M5 12l5 5 9-10" initial={false} animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={{ duration: 0.25 }} />
        </svg>
      </motion.span>
    </button>
  )
}
