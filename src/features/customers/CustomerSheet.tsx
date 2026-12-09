import type { Customer } from '@/api/types'
import { CustomerSheetContent } from './CustomerSheetContent'

interface CustomerSheetProps {
  readonly customerId: number | null
  readonly canEdit: boolean
  readonly onEdit: (customer: Customer) => void
  readonly onClose: () => void
}

/**
 * Un cliente: sus datos, cuánto viene y gasta, y sus últimos pedidos. La hoja
 * solo existe mientras hay un cliente elegido: al cerrarla se desmonta entera.
 */
export function CustomerSheet({ customerId, canEdit, onEdit, onClose }: CustomerSheetProps) {
  if (customerId === null) {
    return null
  }
  return <CustomerSheetContent customerId={customerId} canEdit={canEdit} onEdit={onEdit} onClose={onClose} />
}
