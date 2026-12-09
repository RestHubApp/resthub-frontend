import type { UseFormRegisterReturn } from 'react-hook-form'

import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { PAYMENT_METHODS } from '@/features/orders/orderLabels'

interface PaymentMethodPickerProps {
  readonly field: UseFormRegisterReturn
}

/**
 * Los medios de pago como fichas grandes.
 *
 * Son radios nativos: se registran como cualquier campo, las flechas del
 * teclado recorren las opciones y el lector de pantalla dice cual esta elegida.
 * La elegida lleva borde de marca y un check, no el relleno del boton de
 * cobrar: asi el dialogo tiene una sola accion principal. Con un numero impar
 * de medios, el ultimo ocupa la fila entera en vez de dejar un hueco.
 */
export function PaymentMethodPicker({ field }: PaymentMethodPickerProps) {
  return (
    <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
      <legend className="mb-2 text-sm font-medium">Medio de pago</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 max-sm:[&>label:last-child:nth-child(odd)]:col-span-2">
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.value}
            className="group flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold ring-1 ring-input transition-colors hover:bg-muted has-checked:bg-secondary has-checked:text-secondary-foreground has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input type="radio" value={method.value} className="sr-only" {...field} />
            <Icon glyph={icons.confirm} size={16} className="hidden text-primary group-has-checked:block" />
            {method.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
