import type { Reservation, ReservationStatus } from '@/api/types'
import { StatusBadge } from '@/components/StatusBadge'
import { formatTime } from '@/services/format'
import { STATUS_TONE } from './reservationLabels'
import { ReservationActions } from './ReservationActions'

interface ReservationRowProps {
  readonly reservation: Reservation
  readonly tableLabel: string | null
  readonly timeZone: string
  readonly canManage: boolean
  readonly busy: boolean
  readonly onEdit: () => void
  readonly onStatus: (status: ReservationStatus) => void
}

/**
 * Una reserva del día: la hora grande, a nombre de quién y su estado, y
 * debajo cuántos, la mesa, el teléfono (se toca para llamar) y la nota. Las
 * acciones solo mientras sigue pendiente.
 */
export function ReservationRow({ reservation, tableLabel, timeZone, canManage, busy, onEdit, onStatus }: ReservationRowProps) {
  const time = formatTime(reservation.reserved_for, timeZone)
  const { phone, notes } = reservation

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0">
      <span className="w-16 shrink-0 self-start text-lg leading-snug font-bold tabular-nums">{time}</span>
      <span className="flex min-w-0 flex-[1_1_12rem] flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {reservation.customer_name}
          <StatusBadge label={reservation.status_label} tone={STATUS_TONE[reservation.status]} />
        </span>
        <span className="text-sm text-muted-foreground">
          {`${String(reservation.party_size)} personas, ${tableLabel ?? 'sin mesa'}`}
        </span>
        {phone === '' && notes === '' ? null : (
          <span className="flex flex-wrap gap-x-3 text-sm">
            {phone === '' ? null : (
              <a href={`tel:${phone}`} className="font-medium text-primary tabular-nums underline-offset-2 hover:underline">
                {phone}
              </a>
            )}
            {notes === '' ? null : <span className="text-muted-foreground">{notes}</span>}
          </span>
        )}
      </span>
      {canManage && reservation.status === 'booked' ? (
        <ReservationActions
          name={reservation.customer_name}
          who={`${reservation.customer_name} a las ${time}`}
          busy={busy}
          onEdit={onEdit}
          onStatus={onStatus}
        />
      ) : null}
    </li>
  )
}
