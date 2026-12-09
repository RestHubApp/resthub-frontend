import { advanceOrder, type OrderStep } from '@/api/orders'
import type { OrderResponse } from '@/api/types'
import { Icon } from '@/components/Icon'
import { Button } from '@/components/ui/button'
import { nextStepFor, stepDoneMessage } from '@/features/orders/nextStep'
import { isActive } from '@/features/orders/orderLabels'
import { useCanTakeStep } from '@/features/orders/useCanTakeStep'
import { useOrderAction } from '@/features/orders/useOrderAction'
import { OrderMoreActions } from './OrderMoreActions'

interface OrderActionsProps {
  readonly order: OrderResponse
  readonly onCharge: () => void
  readonly onCancel: () => void
}

// En el celular, fija encima de la barra de navegación, como la del carrito;
// en la laptop vuelve a su lugar bajo la cabecera.
const BAR =
  'fixed inset-x-0 bottom-[calc(4.0625rem+env(safe-area-inset-bottom))] z-30 border-t bg-card px-4 py-2.5 shadow-bar lg:static lg:z-auto lg:border-t-0 lg:bg-transparent lg:p-0 lg:shadow-none'

/**
 * Lo que se puede hacer con el pedido ahora: un paso principal, grande, y
 * «Más acciones» con el resto. En el celular van en una barra fija al pie,
 * al alcance del pulgar aunque la lista de platos sea larga.
 *
 * El paso depende del estado y del permiso: el mesero ve "Marcar servido"
 * cuando esta listo, el encargado ademas "Marcar listo" y "Cobrar".
 */
export function OrderActions({ order, onCharge, onCancel }: OrderActionsProps) {
  const step = nextStepFor(order.status)
  const can = useCanTakeStep(order, step)
  const advance = useOrderAction({
    mutationFn: (step: OrderStep) => advanceOrder(order.id, step),
    success: stepDoneMessage,
    failure: 'No se pudo actualizar el pedido.',
  })

  if (!isActive(order.status)) {
    return (
      <div className="flex">
        <OrderMoreActions order={order} onCancel={onCancel} />
      </div>
    )
  }

  return (
    <div className={BAR}>
      <div className="mx-auto flex max-w-app items-center gap-2 lg:mx-0 lg:gap-3">
        {step !== undefined && can ? (
          <Button
            type="button"
            size="lg"
            className="flex-1 lg:flex-none"
            disabled={advance.isPending}
            onClick={() => {
              if (step.action === 'charge') {
                onCharge()
                return
              }
              advance.mutate(step.action)
            }}
          >
            <Icon glyph={step.icon} size={18} />
            <span>{advance.isPending ? 'Guardando…' : step.label}</span>
          </Button>
        ) : (
          <p className="m-0 flex-1 rounded-lg bg-muted px-4 py-3 text-sm font-medium lg:flex-none">{step?.waiting}</p>
        )}
        <OrderMoreActions order={order} onCancel={onCancel} />
      </div>
    </div>
  )
}
