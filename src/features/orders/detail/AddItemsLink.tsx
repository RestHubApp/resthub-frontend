import { Link } from 'react-router'

import type { OrderResponse } from '@/api/types'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { Button } from '@/components/ui/button'
import { isActive } from '@/features/orders/orderLabels'
import { paths } from '@/services/paths'

/**
 * «Agregar platos», en la cabecera de la lista de platos: es donde se mira
 * para saber qué falta. Solo mientras el pedido sigue en curso.
 */
export function AddItemsLink({ order }: { readonly order: OrderResponse }) {
  if (!isActive(order.status)) {
    return null
  }
  return (
    <Button asChild variant="outline">
      <Link to={paths.orders.addItems(order.id)}>
        <Icon glyph={icons.add} size={18} />
        <span>Agregar platos</span>
      </Link>
    </Button>
  )
}
