import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { Button } from '@/components/ui/button'
import type { TakeawayValues } from './takeawaySchema'

type TakeawayMode = TakeawayValues['mode']

interface TakeawayModePickerProps {
  readonly value: TakeawayMode
  readonly onChange: (mode: TakeawayMode) => void
}

const MODES: readonly { value: TakeawayMode; label: string }[] = [
  { value: 'takeaway', label: 'Recoge en local' },
  { value: 'delivery', label: 'Delivery' },
]

/**
 * Elegir cómo se entrega el pedido: recoge en el local o delivery. El modo
 * elegido se marca con el borde de marca, no con el relleno del botón de guardar.
 */
export function TakeawayModePicker({ value, onChange }: TakeawayModePickerProps) {
  return (
    <div role="radiogroup" aria-label="Cómo se entrega" className="grid grid-cols-2 gap-2">
      {MODES.map((modeOption) => (
        <Button
          key={modeOption.value}
          type="button"
          role="radio"
          aria-checked={value === modeOption.value}
          variant="outline"
          className="aria-checked:border-primary aria-checked:bg-secondary aria-checked:text-secondary-foreground aria-checked:ring-1 aria-checked:ring-primary"
          onClick={() => {
            onChange(modeOption.value)
          }}
        >
          <Icon glyph={modeOption.value === 'delivery' ? icons.delivery : icons.takeaway} size={16} />
          <span>{modeOption.label}</span>
        </Button>
      ))}
    </div>
  )
}
