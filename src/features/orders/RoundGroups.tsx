import { type ReactNode, useId } from 'react'

import type { OrderItemResponse, OrderResponse } from '@/api/types'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { kitchenRounds } from './kitchenRounds'
import { NewRoundBadge } from './NewRoundBadge'

interface RoundGroupsProps {
  readonly order: OrderResponse
  /** Cómo se dibuja una lista de platos: la cocina sin precios, el detalle con ellos. */
  readonly renderItems: (items: readonly OrderItemResponse[]) => ReactNode
}

/**
 * Los platos de un pedido por ronda: arriba lo agregado en la última, con
 * «Nuevo» y una franja de marca al costado, y debajo, plegado y atenuado, lo
 * que ya se había enviado. Un pedido que fue a cocina de una sola vez se ve
 * como siempre. Sin recuadro propio: la tarjeta del pedido ya es la superficie.
 */
export function RoundGroups({ order, renderItems }: RoundGroupsProps) {
  const titleId = useId()
  const { added, sent } = kitchenRounds(order)
  if (added === null) {
    return <>{renderItems(sent)}</>
  }

  return (
    <div className="flex flex-col gap-3">
      <section aria-labelledby={titleId} className="flex flex-col gap-2 border-s-4 border-primary ps-3">
        <p id={titleId} className="m-0 flex flex-wrap items-center gap-2 text-sm font-bold">
          Agregado (ronda {added.round})
          <NewRoundBadge />
        </p>
        {renderItems(added.items)}
      </section>
      {sent.length === 0 ? null : (
        <details className="group text-muted-foreground">
          <summary className="flex w-fit min-h-8 cursor-pointer list-none items-center gap-1 rounded text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            <Icon glyph={icons.next} size={16} className="transition-transform group-open:rotate-90 motion-reduce:transition-none" />
            Ya enviados ({sent.length})
          </summary>
          <div className="pt-2">{renderItems(sent)}</div>
        </details>
      )}
    </div>
  )
}
