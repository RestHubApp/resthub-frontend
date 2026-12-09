import { StatusBadge } from './StatusBadge'

interface ActiveLabelProps {
  readonly isActive: boolean
  /** «Activa» o «Activo», según de qué se hable. */
  readonly active: string
  readonly inactive: string
}

/**
 * Si algo está activo. Lo normal va en texto tenue y solo lo inactivo lleva
 * insignia: en una lista donde casi todo está activo, una insignia verde por
 * fila no dice nada y tapa la que sí importa.
 */
export function ActiveLabel({ isActive, active, inactive }: ActiveLabelProps) {
  if (isActive) {
    return <span className="text-sm text-muted-foreground">{active}</span>
  }
  return <StatusBadge label={inactive} />
}
