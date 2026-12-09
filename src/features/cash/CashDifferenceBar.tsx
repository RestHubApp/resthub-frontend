import { differenceLabel } from './cashDifference'

interface CashDifferenceBarProps {
  /** Diferencia en centavos, o `null` mientras el monto no es válido. */
  readonly difference: number | null
}

// Cuadrar es lo esperado; faltar dinero es lo grave; sobrar también se revisa.
function toneOf(cents: number): string {
  if (cents === 0) {
    return 'text-success'
  }
  return cents < 0 ? 'text-destructive' : 'text-warning'
}

/**
 * La diferencia entre lo contado y lo esperado, anunciada mientras se escribe.
 * Va junto al botón de cerrar: es lo último que se mira antes de pulsarlo.
 */
export function CashDifferenceBar({ difference }: CashDifferenceBarProps) {
  return (
    <p aria-live="polite" data-testid="cash-difference" className="m-0 flex items-baseline gap-2">
      <span className="text-sm text-muted-foreground">Diferencia</span>
      {difference === null ? (
        <span className="font-medium text-muted-foreground">por calcular</span>
      ) : (
        <span className={`text-xl font-bold tabular-nums ${toneOf(difference)}`}>{differenceLabel(difference)}</span>
      )}
    </p>
  )
}
