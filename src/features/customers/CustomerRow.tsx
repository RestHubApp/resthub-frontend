import type { Customer } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { formatMoney } from '@/services/format'

interface CustomerRowProps {
  readonly customer: Customer
  readonly onOpen: () => void
}

function visits(count: number): string {
  return count === 1 ? '1 visita' : `${String(count)} visitas`
}

/**
 * Un cliente en la lista: nombre y teléfono a la izquierda, visitas y gasto a
 * la derecha. En la laptop las cifras forman columnas alineadas para comparar
 * de un vistazo; en el celular van una sobre otra junto al nombre.
 */
export function CustomerRow({ customer, onOpen }: CustomerRowProps) {
  return (
    <li>
      <button
        type="button"
        className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg px-3 py-2.5 text-left hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:grid-cols-[minmax(0,1fr)_7rem_7rem]"
        onClick={onOpen}
      >
        <span className="flex min-w-0 flex-col">
          <span className="flex flex-wrap items-center gap-2 font-medium">
            {customer.name}
            {customer.is_frequent ? <StatusBadge label="Frecuente" tone="completed" /> : null}
          </span>
          <span className="text-sm text-muted-foreground tabular-nums">{customer.phone === '' ? 'Sin teléfono' : customer.phone}</span>
        </span>
        <span className="flex flex-col items-end sm:contents">
          <span className="text-sm text-muted-foreground tabular-nums sm:text-right">{visits(customer.visits)}</span>
          <span className="font-semibold tabular-nums sm:text-right">{formatMoney(customer.spent)}</span>
        </span>
      </button>
    </li>
  )
}
