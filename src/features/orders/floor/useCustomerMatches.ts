import { useQuery } from '@tanstack/react-query'
import { useDeferredValue } from 'react'

import { customerSearchQuery } from '@/api/customers'

const MIN_SEARCH = 3
const MAX_RESULTS = 5

/**
 * Los clientes de la libreta que coinciden con lo escrito en el nombre.
 *
 * Busca desde la tercera letra y solo mientras no se eligió a nadie: elegido
 * un cliente, su nombre ya no es una búsqueda. `isUnknown` dice que se buscó
 * y no hay nadie con ese nombre.
 */
export function useCustomerMatches(name: string, customerId: number | null) {
  const search = useDeferredValue(name.trim())
  const isSearching = customerId === null && search.length >= MIN_SEARCH
  const customers = useQuery({ ...customerSearchQuery(search), enabled: isSearching })
  const found = isSearching ? (customers.data?.items ?? []).slice(0, MAX_RESULTS) : []
  return { found, isUnknown: isSearching && customers.isSuccess && found.length === 0 }
}
