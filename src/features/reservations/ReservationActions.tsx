import { useState } from 'react'

import type { ReservationStatus } from '@/api/types'
import { ActionsMenu } from '@/components/ActionsMenu'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import * as icons from '@/components/icons'
import { Button } from '@/components/ui/button'

type Irreversible = 'no_show' | 'cancelled'

const CONFIRMS: Record<Irreversible, { title: (who: string) => string; confirmLabel: string }> = {
  no_show: { title: (who) => `¿Marcar que no vino la reserva de ${who}?`, confirmLabel: 'No vinieron' },
  cancelled: { title: (who) => `¿Cancelar la reserva de ${who}?`, confirmLabel: 'Cancelar la reserva' },
}

interface ReservationActionsProps {
  /** A nombre de quién, para el nombre del menú. */
  readonly name: string
  /** A nombre de quién y a qué hora, para la pregunta. */
  readonly who: string
  readonly busy: boolean
  readonly onEdit: () => void
  readonly onStatus: (status: ReservationStatus) => void
}

/**
 * Lo que se hace con una reserva pendiente. «Llegaron» es lo de todos los
 * días y queda a la vista; editar, marcar que no vinieron y cancelar van en
 * «⋯». Las dos últimas no se deshacen (la reserva ya no se puede editar y su
 * mesa queda libre): se confirman.
 */
export function ReservationActions({ name, who, busy, onEdit, onStatus }: ReservationActionsProps) {
  // La pregunta se recuerda aparte de si está abierta: al cerrarse no se vacía a mitad de la animación.
  const [asked, setAsked] = useState<Irreversible>('cancelled')
  const [isOpen, setIsOpen] = useState(false)
  const ask = (status: Irreversible) => {
    setAsked(status)
    setIsOpen(true)
  }

  return (
    <span className="flex items-center gap-2">
      <Button type="button" disabled={busy} onClick={() => {
        onStatus('seated')
      }}>
        Llegaron
      </Button>
      <ActionsMenu
        label={`Más acciones de la reserva de ${name}`}
        size="default"
        items={[
          { label: 'Editar', icon: icons.edit, onSelect: onEdit },
          { label: 'No vinieron', icon: icons.cancel, isDisabled: busy, onSelect: () => { ask('no_show') } },
          { label: 'Cancelar la reserva', icon: icons.delete, isDestructive: true, isDisabled: busy, onSelect: () => { ask('cancelled') } },
        ]}
      />
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={CONFIRMS[asked].title(who)}
        description="No se puede deshacer: la reserva ya no se podrá editar y su mesa queda libre."
        confirmLabel={CONFIRMS[asked].confirmLabel}
        cancelLabel="Volver"
        onConfirm={() => {
          onStatus(asked)
        }}
      />
    </span>
  )
}
