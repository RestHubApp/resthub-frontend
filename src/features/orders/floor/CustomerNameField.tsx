import { type UseFormReturn, useWatch } from 'react-hook-form'

import { TextField } from '@/components/TextField'
import * as icons from '@/components/icons'
import { Button } from '@/components/ui/button'
import { CustomerResults } from './CustomerResults'
import { EMPTY_TAKEAWAY, fromCustomer, MAX_CUSTOMER, type TakeawayValues } from './takeawaySchema'
import { useCustomerMatches } from './useCustomerMatches'

interface CustomerNameFieldProps {
  readonly form: UseFormReturn<TakeawayValues>
  readonly delivery: boolean
}

/**
 * El nombre del cliente, que también lo busca en la libreta.
 *
 * Un solo campo: al escribir tres letras aparecen los clientes que coinciden
 * y tocar uno llena sus datos; si no se elige a nadie, queda el nombre
 * escrito. Antes eran dos campos (buscar y nombre) que pedían lo mismo.
 * Elegido de la libreta, deja de buscar y ofrece cambiarlo.
 */
export function CustomerNameField({ form, delivery }: CustomerNameFieldProps) {
  const name = useWatch({ control: form.control, name: 'customer_name' })
  const customerId = useWatch({ control: form.control, name: 'customer_id' })
  const { found, isUnknown } = useCustomerMatches(name, customerId)
  const isPicked = customerId !== null

  return (
    <div className="flex flex-col gap-2">
      <TextField
        id="takeaway-customer"
        label={delivery ? 'Nombre de quien recibe' : 'Nombre del cliente (opcional)'}
        placeholder="Por ejemplo, Ana"
        icon={icons.profile}
        autoComplete="off"
        maxLength={MAX_CUSTOMER}
        hint={isPicked ? undefined : 'Si ya pidió antes, elígelo de la lista y se llenan sus datos.'}
        field={form.register('customer_name')}
        error={form.formState.errors.customer_name?.message}
      />
      {found.length > 0 ? (
        <CustomerResults
          customers={found}
          onPick={(customer) => {
            form.reset(fromCustomer(customer, form.getValues('mode')))
          }}
        />
      ) : null}
      <p aria-live="polite" className="m-0 text-sm text-muted-foreground empty:hidden">
        {delivery && isUnknown ? 'No está en la libreta: escribe sus datos abajo.' : null}
      </p>
      {isPicked ? (
        <p className="m-0 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          De la libreta de clientes.
          <Button
            type="button"
            variant="link"
            className="h-auto p-0"
            onClick={() => {
              form.reset({ ...EMPTY_TAKEAWAY, mode: form.getValues('mode') })
            }}
          >
            Elegir otro
          </Button>
        </p>
      ) : null}
    </div>
  )
}
