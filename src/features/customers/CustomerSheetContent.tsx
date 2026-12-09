import { useQuery } from '@tanstack/react-query'

import { customerQuery } from '@/api/customers'
import type { Customer, CustomerContact } from '@/api/types'
import { DetailSheet } from '@/components/DetailSheet'
import { Button } from '@/components/ui/button'
import { CustomerSheetBody } from './CustomerSheetBody'
import { useRevealContact } from './useRevealContact'

interface CustomerSheetContentProps {
  readonly customerId: number
  readonly canEdit: boolean
  readonly onEdit: (customer: Customer) => void
  readonly onClose: () => void
}

function contact(customer: Customer, revealed: CustomerContact | null): string {
  const shown = revealed ?? customer
  return [shown.phone, shown.email].filter((data) => data !== '').join(' · ') || 'Sin datos de contacto'
}

/**
 * La ficha abierta. Es una `DetailSheet`: a la derecha en la laptop y desde
 * abajo en el celular, con «Editar datos» fijo al pie. Al cerrarla se desmonta
 * y lo revelado con «Ver completo» se pierde.
 */
export function CustomerSheetContent({ customerId, canEdit, onEdit, onClose }: CustomerSheetContentProps) {
  const customer = useQuery(customerQuery(customerId))
  const { contact: revealed, reveal } = useRevealContact(customerId)
  const data = customer.data

  return (
    <DetailSheet
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        }
      }}
      title={data?.name ?? 'Cliente'}
      description={data ? contact(data, revealed) : 'Cargando…'}
      footer={canEdit && data !== undefined ? (
        <Button type="button" onClick={() => {
          onEdit(data)
        }}>
          Editar datos
        </Button>
      ) : undefined}
    >
      <CustomerSheetBody
        customer={data}
        error={customer.error}
        canEdit={canEdit}
        onClose={onClose}
        reveal={revealed === null ? reveal : undefined}
      />
    </DetailSheet>
  )
}
