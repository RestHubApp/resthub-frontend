import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { useQueuedOrders } from '@/store/offlineQueue'
import { useStaffAccount } from '@/store/session'
import { leavePreview } from './leavePreview'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'

// En la franja, el color del texto de la franja como fondo (blanco en los temas claros, casi negro en los oscuros); en una pantalla, el botón principal de siempre.
const STYLES = {
  banner: 'bg-warning-foreground px-3 text-warning hover:bg-warning-foreground/90 focus-visible:ring-warning-foreground/70',
  page: '',
} as const

interface PreviewExitButtonProps {
  /** Dónde va: en la franja de arriba (por omisión) o en una pantalla. */
  readonly tone?: keyof typeof STYLES
}

/**
 * «Salir de la vista previa», en la franja de arriba o en una pantalla.
 *
 * Si quedaron pedidos sin enviar en el local de muestra, se avisa antes de
 * descartarlos: nada se pierde en silencio, ni siquiera en una prueba.
 */
export function PreviewExitButton({ tone = 'banner' }: PreviewExitButtonProps) {
  const pending = useQueuedOrders(useStaffAccount())

  const button = (onClick?: () => void) => (
    <Button type="button" className={STYLES[tone]} onClick={onClick}>
      <Icon glyph={icons.signOut} size={18} />
      <span>Salir de la vista previa</span>
    </Button>
  )

  if (pending.length === 0) {
    return button(leavePreview)
  }
  const howMany = pending.length === 1 ? 'Un pedido del local de muestra espera' : `${String(pending.length)} pedidos del local de muestra esperan`
  return (
    <ConfirmDialog
      trigger={button()}
      title="¿Salir con pedidos sin enviar?"
      description={`${howMany} señal: ${pending.map((order) => order.label).join(', ')}. Al salir de la vista previa se descartan.`}
      confirmLabel="Salir y descartarlos"
      onConfirm={leavePreview}
    />
  )
}
