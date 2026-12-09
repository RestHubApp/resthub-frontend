import { Fragment } from 'react'

import type { OrderResponse } from '@/api/types'
import { formatMoney, toCents } from '@/services/format'

interface ReceiptTotalsProps {
  readonly order: OrderResponse
  /** Lo que entregó el cliente en el último pago, o vacío si no aplica. */
  readonly received: string
  /** Sin vuelto, el aviso de arriba ya muestra el total en grande: aquí no se repite. */
  readonly withTotal?: boolean | undefined
}

/** Total cobrado, propinas y lo recibido; cada fila solo si aporta algo. */
export function ReceiptTotals({ order, received, withTotal = true }: ReceiptTotalsProps) {
  const rows: readonly (readonly [string, string] | null)[] = [
    withTotal ? ['Total cobrado', order.total] : null,
    toCents(order.tips) > 0 ? ['Propinas', order.tips] : null,
    received === '' ? null : ['Recibido', received],
  ]
  const shown = rows.filter((row) => row !== null)
  if (shown.length === 0) {
    return null
  }

  return (
    <dl className="m-0 grid grid-cols-2 gap-y-1 text-sm">
      {shown.map(([label, amount]) => (
        <Fragment key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="m-0 text-right tabular-nums">{formatMoney(amount)}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
