import type { Invoice } from '@/api/types'
import { StatusBadge, type StatusTone } from '@/components/StatusBadge'
import { formatDateTime, formatMoney } from '@/services/format'
import { InvoiceRowActions } from './InvoiceRowActions'
import type { InvoiceSlot } from './invoiceSlot'

interface InvoiceRowProps {
  readonly invoice: Invoice
  readonly timeZone: string
  readonly resending: boolean
  readonly onResend: () => void
  readonly Slot?: InvoiceSlot | undefined
}

// El estado ante SUNAT con el color de las demás insignias; un simulado no tiene tono.
const TONE_BY_STATUS: Readonly<Record<Invoice['status'], StatusTone | undefined>> = {
  accepted: 'completed',
  pending: 'pending',
  rejected: 'cancelled',
  simulated: undefined,
}

/** Anulado pesa más que el estado ante SUNAT. */
function badgeOf(invoice: Invoice) {
  return invoice.is_voided
    ? <StatusBadge label="Anulado" />
    : <StatusBadge label={invoice.status_label} tone={TONE_BY_STATUS[invoice.status]} />
}

/** El motivo del rechazo de SUNAT, solo si sigue vigente. */
function rejectionOf(invoice: Invoice): string | null {
  const isRejected = invoice.status === 'rejected' && !invoice.is_voided
  return isRejected && invoice.provider_message !== '' ? invoice.provider_message : null
}

/**
 * Un comprobante emitido: número y estado, cliente y fecha, el monto a la
 * derecha y todas sus acciones juntas. Uno anulado se ve apagado y tachado.
 */
export function InvoiceRow({ invoice, timeZone, resending, onResend, Slot }: InvoiceRowProps) {
  const voided = invoice.is_voided ? 'text-muted-foreground line-through' : ''
  const rejection = rejectionOf(invoice)
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg px-4 py-3 ring-1 ring-border">
      <div className="flex min-w-0 flex-[1_1_14rem] flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className={`font-semibold ${voided}`}>{invoice.code}</span>
          {badgeOf(invoice)}
        </span>
        <span className="text-sm text-muted-foreground">
          {invoice.customer_name}, {formatDateTime(invoice.issued_at, timeZone)}
        </span>
        {rejection === null ? null : <span className="text-sm text-destructive">{rejection}</span>}
      </div>
      <span className={`text-base font-semibold tabular-nums ${voided}`}>{formatMoney(invoice.total)}</span>
      <div className="flex flex-wrap items-center gap-1">
        <InvoiceRowActions invoice={invoice} resending={resending} onResend={onResend} />
        {Slot === undefined ? null : <Slot invoice={invoice} />}
      </div>
    </li>
  )
}
