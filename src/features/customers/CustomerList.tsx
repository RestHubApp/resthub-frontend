import { useQuery } from '@tanstack/react-query'
import { useDeferredValue, useState } from 'react'

import { customerSearchQuery } from '@/api/customers'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { SectionCard } from '@/components/SectionCard'
import { Input } from '@/components/ui/input'
import { CustomerListStatus } from './CustomerListStatus'
import { CustomerRow } from './CustomerRow'

interface CustomerListProps {
  readonly onOpen: (customerId: number) => void
}

function howMany(total: number): string {
  return total === 1 ? '1 cliente' : `${String(total)} clientes`
}

/** Buscar en la libreta por nombre o teléfono. Muestra los 50 primeros que coinciden. */
export function CustomerList({ onOpen }: CustomerListProps) {
  const [text, setText] = useState('')
  const search = useDeferredValue(text.trim())
  const customers = useQuery(customerSearchQuery(search))
  const list = customers.data?.items ?? []
  const empty = search === '' ? 'Todavía no hay clientes' : 'Nadie coincide con la búsqueda'

  return (
    <SectionCard title={customers.data ? howMany(customers.data.total) : 'Clientes'}>
      <div className="relative">
        <Icon glyph={icons.search} size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Buscar por nombre o teléfono"
          placeholder="Buscar por nombre o teléfono"
          className="pl-9"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
          }}
        />
      </div>
      <CustomerListStatus
        isPending={customers.isPending}
        isError={customers.isError}
        isEmpty={customers.isSuccess && list.length === 0}
        error={customers.error}
        emptyTitle={empty}
        onRetry={() => {
          void customers.refetch()
        }}
      />
      <ul className="-mx-3 my-0 flex list-none flex-col divide-y divide-border p-0">
        {list.map((customer) => (
          <CustomerRow key={customer.id} customer={customer} onOpen={() => {
            onOpen(customer.id)
          }} />
        ))}
      </ul>
    </SectionCard>
  )
}
