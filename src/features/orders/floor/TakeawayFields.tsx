import type { UseFormReturn } from 'react-hook-form'

import { CustomerNameField } from './CustomerNameField'
import { DeliveryFields } from './DeliveryFields'
import type { TakeawayValues } from './takeawaySchema'

interface TakeawayFieldsProps {
  readonly form: UseFormReturn<TakeawayValues>
  readonly delivery: boolean
}

/** Nombre del cliente (que también lo busca) y, si es delivery, teléfono, dirección y referencia. */
export function TakeawayFields({ form, delivery }: TakeawayFieldsProps) {
  return (
    <>
      <CustomerNameField form={form} delivery={delivery} />
      {delivery ? <DeliveryFields form={form} /> : null}
    </>
  )
}
