import type { OrderResponse } from '@/api/types'
import type { DataColumn } from '@/components/DataTable'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { Button } from '@/components/ui/button'
import { formatDateTime, formatMoney } from '@/services/format'
import { orderPlace } from '@/features/orders/orderLabels'
import { OrderStatusBadge } from '@/features/orders/OrderStatusBadge'

/**
 * Las columnas de la tabla del historial, con las fechas en la zona horaria del
 * local. El número del pedido es también el botón que despliega su detalle:
 * una columna entera de «Ver» repetía lo mismo en cada fila.
 */
export function buildColumns(timeZone: string): DataColumn<OrderResponse>[] {
  return [
    {
      id: 'numero',
      header: 'N.º',
      cell: (order, { isExpanded, toggleExpanded }) => (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-2 px-2 font-semibold tabular-nums"
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? 'Ocultar' : 'Ver'} el detalle del pedido #${String(order.number)}`}
          onClick={toggleExpanded}
        >
          <Icon glyph={icons.next} size={16} className={`transition-transform motion-reduce:transition-none ${isExpanded ? 'rotate-90' : ''}`} />
          <span>#{order.number}</span>
        </Button>
      ),
    },
    { id: 'fecha', header: 'Abierto', cell: (order) => formatDateTime(order.created_at, timeZone) },
    { id: 'lugar', header: 'Mesa o cliente', cell: (order) => orderPlace(order), className: 'whitespace-normal' },
    { id: 'mesero', header: 'Mesero', cell: (order) => order.waiter_name },
    { id: 'estado', header: 'Estado', cell: (order) => <OrderStatusBadge status={order.status} /> },
    {
      id: 'pago',
      header: 'Pago',
      cell: (order) => order.payment_method_label ?? <span className="text-muted-foreground">Sin cobrar</span>,
    },
    { id: 'total', header: 'Total', cell: (order) => formatMoney(order.total), className: 'text-right tabular-nums' },
  ]
}
