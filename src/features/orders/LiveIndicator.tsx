import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { Badge } from '@/components/ui/badge'
import type { LiveStatus } from '@/store/liveStatus'

interface LiveIndicatorProps {
  readonly status: LiveStatus
}

const LABELS: Record<LiveStatus, string> = {
  connecting: 'Conectando…',
  live: 'En vivo',
  offline: 'Sin conexión, reintentando',
}

/**
 * Si la pantalla se esta actualizando sola.
 *
 * Quien mira el tablero tiene que saber si puede confiar en lo que ve sin
 * recargar. Mientras todo anda es una linea tenue, sin punto que parpadee:
 * solo llama la atencion, como insignia ambar, cuando se corta. Se anuncia
 * con `role="status"` para que el lector de pantalla avise cuando se corta o vuelve.
 */
export function LiveIndicator({ status }: LiveIndicatorProps) {
  const label = LABELS[status]

  if (status === 'offline') {
    return (
      <Badge asChild variant="warning" className="m-0 h-auto min-h-8 gap-2 px-3 text-sm whitespace-normal">
        <p role="status">
          <Icon glyph={icons.offline} size={16} />
          <span>{label}</span>
        </p>
      </Badge>
    )
  }

  return (
    <p role="status" className="m-0 flex items-center gap-1.5 text-sm text-muted-foreground">
      <Icon glyph={icons.live} size={16} className={status === 'live' ? 'text-success' : undefined} />
      <span>{label}</span>
    </p>
  )
}
