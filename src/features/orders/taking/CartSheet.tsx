import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { CartLineList } from './CartLineList'
import { cartTotals } from './cartTotals'
import type { DraftLine } from './useOrderDraft'

interface CartSheetProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly title: string
  readonly lines: readonly DraftLine[]
  readonly onQuantity: (lineKey: string, quantity: number) => void
  readonly onNotes: (lineKey: string, notes: string) => void
  readonly submitLabel: string
  readonly pending: boolean
  readonly onSubmit: () => void
}

/**
 * El pedido antes de mandarlo: cantidades, notas y total.
 *
 * Sube desde abajo, como el resto de lo que se abre en el celular, y deja el
 * boton de enviar al alcance del pulgar al pie.
 */
export function CartSheet({
  open,
  onOpenChange,
  title,
  lines,
  onQuantity,
  onNotes,
  submitLabel,
  pending,
  onSubmit,
}: CartSheetProps) {
  const { count, total } = cartTotals(lines)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[90dvh] w-full max-w-2xl gap-4 overflow-y-auto rounded-t-2xl px-4 pt-5 pb-0"
      >
        <SheetTitle className="m-0 pr-10 font-heading text-lg font-semibold">{title}</SheetTitle>
        <SheetDescription className="m-0">
          Revisa las cantidades y anota lo que la cocina tiene que saber.
        </SheetDescription>
        <CartLineList lines={lines} onQuantity={onQuantity} onNotes={onNotes} />
        {/* El total y «Enviar» quedan pegados al pie: con muchas líneas no se van de la pantalla. */}
        <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t bg-popover px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-baseline justify-between">
            <span className="text-muted-foreground">{count}</span>
            <span className="text-xl font-bold tabular-nums">{total}</span>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="px-4" onClick={() => {
              onOpenChange(false)
            }}>
              Seguir eligiendo
            </Button>
            <Button type="button" size="lg" disabled={lines.length === 0 || pending} onClick={onSubmit}>
              <Icon glyph={icons.send} size={18} />
              <span>{pending ? 'Enviando…' : submitLabel}</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
