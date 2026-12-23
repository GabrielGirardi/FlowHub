import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { useNarrow } from '@/lib/hooks'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/** Janela no computador; no celular, folha que sobe e se fecha arrastando para baixo. */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const narrow = useNarrow()
  const hidden = narrow ? { y: '100%' } : { y: 24, opacity: 0 }
  return (
    <Dialog.Root open={open} onOpenChange={next => !next && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-40 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center min-[761px]:items-center min-[761px]:p-6">
              <Dialog.Content asChild forceMount aria-describedby={undefined}>
                <motion.div
                  className="pointer-events-auto flex max-h-[88dvh] w-full max-w-[600px] flex-col rounded-t-3xl bg-bg text-ink outline-none min-[761px]:rounded-3xl"
                  initial={hidden} animate={{ y: 0, opacity: 1 }} exit={hidden}
                  transition={{ type: 'spring', damping: 34, stiffness: 380 }}
                >
                  {narrow && (
                    <motion.div
                      className="grid h-7 flex-none touch-none place-items-center" aria-hidden="true"
                      onPanEnd={(_, info) => (info.offset.y > 60 || info.velocity.y > 400) && onClose()}
                    >
                      <span className="h-1.5 w-11 rounded-full bg-line" />
                    </motion.div>
                  )}
                  <div className="overflow-y-auto overscroll-contain px-5 pt-2 pb-[calc(24px+env(safe-area-inset-bottom,0px))] min-[761px]:p-7">
                    <Dialog.Title className="mb-4 text-2xl">{title}</Dialog.Title>
                    {children}
                  </div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
