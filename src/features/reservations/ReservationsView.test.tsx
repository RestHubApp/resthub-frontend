import { describe, expect, it } from '@jest/globals'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'

import { table, reservation } from '#jest/fixtures/panel'
import { signInAs, mountScreen, PERMISSIONS_WAITER, ErrorResponse, server } from '#jest/harness'
import type { Reservation } from '@/api/types'
import { ReservationsView } from './ReservationsView'

const STATUS = '/reservations/21/status'

const DAY = '2026-09-25'
const LIST = '/reservations'
const FAMILY = 'Familia Huamán'
const MENU = { name: `Más acciones de la reserva de ${FAMILY}` }
const CANCEL_RESERVATION = { name: 'Cancelar la reserva' }

function open(reservations: Reservation[] = [reservation()], permissions?: Parameters<typeof signInAs>[0]) {
  const api = server()
    .on('get', LIST, (request: { params: Record<string, unknown> }) => (request.params['day'] === DAY ? reservations : []))
    .on('get', '/tables', [table(1, '1'), table(2, '2'), table(3, 'Terraza')])
  signInAs(permissions)
  const mount = mountScreen(<ReservationsView />)
  fireEvent.change(screen.getByLabelText('Día'), { target: { value: DAY } })
  return { api, ...mount }
}

describe('ReservationsView: el día', () => {
  it('lista las reservas del día con hora del local, personas, mesa y notas', async () => {
    open()
    expect(await screen.findByText(FAMILY)).toBeInTheDocument()
    expect(screen.getByText('8:00 p. m.')).toBeInTheDocument()
    expect(screen.getByText('4 personas, Mesa 2')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '912345678' })).toHaveAttribute('href', 'tel:912345678')
    expect(screen.getByText('Cumpleaños')).toBeInTheDocument()
    expect(screen.getByText('Reservada')).toBeInTheDocument()
  })

  it('una reserva sin mesa lo dice; el mesero no ve acciones ni puede crear', async () => {
    open([reservation({ table_id: null, phone: '', notes: '' })], PERMISSIONS_WAITER)
    expect(await screen.findByText('4 personas, sin mesa')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Llegaron' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nueva reserva' })).not.toBeInTheDocument()
  })

  it('otro día sin reservas lo dice y pide ese día al servidor', async () => {
    const { api } = open()
    await screen.findByText(FAMILY)

    fireEvent.change(screen.getByLabelText('Día'), { target: { value: '2031-01-15' } })

    expect(await screen.findByText('No hay reservas para este día')).toBeInTheDocument()
    expect(api.calls('get', LIST).at(-1)?.params).toEqual({ day: '2031-01-15' })
  })

  it('una reserva que ya llegó no ofrece acciones', async () => {
    open([reservation({ status: 'seated', status_label: 'Llegaron' })])
    expect(await screen.findByText(FAMILY)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Llegaron' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', MENU)).not.toBeInTheDocument()
  })

  it('si la lista falla muestra el error', async () => {
    server().on('get', LIST, new ErrorResponse(500, 'Sin base')).on('get', '/tables', [])
    signInAs()
    mountScreen(<ReservationsView />)
    expect(await screen.findByText('Sin base')).toBeInTheDocument()
  })
})

describe('ReservationsView: estado', () => {
  it('«Llegaron» cambia el estado y lo avisa', async () => {
    const { api, user } = open()
    api.on('post', STATUS, reservation({ status: 'seated', status_label: 'Llegaron' }))

    await user.click(await screen.findByRole('button', { name: 'Llegaron' }))

    expect(await screen.findByText(`${FAMILY}: Llegaron.`)).toBeInTheDocument()
    expect(api.calls('post', STATUS)[0]?.params).toEqual({ value: 'seated' })
  })

  it('si el servidor rechaza el cambio lo avisa', async () => {
    const { api, user } = open()
    api.on('post', STATUS, new ErrorResponse(409, 'La reserva ya se canceló'))

    await user.click(await screen.findByRole('button', MENU))
    await user.click(await screen.findByRole('menuitem', { name: 'No vinieron' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'No vinieron' }))

    expect(await screen.findByText('La reserva ya se canceló')).toBeInTheDocument()
    expect(api.calls('post', STATUS)[0]?.params).toEqual({ value: 'no_show' })
  })

  it('«Cancelar la reserva», desde «⋯», pide confirmación antes de cambiar el estado', async () => {
    const { api, user } = open()
    api.on('post', STATUS, reservation({ status: 'cancelled', status_label: 'Cancelada' }))

    await user.click(await screen.findByRole('button', MENU))
    await user.click(await screen.findByRole('menuitem', CANCEL_RESERVATION))
    const dialog = await screen.findByRole('alertdialog', { name: `¿Cancelar la reserva de ${FAMILY} a las 8:00 p. m.?` })
    expect(api.calls('post', STATUS)).toHaveLength(0)

    await user.click(within(dialog).getByRole('button', { name: 'Volver' }))
    expect(api.calls('post', STATUS)).toHaveLength(0)

    await user.click(screen.getByRole('button', MENU))
    await user.click(await screen.findByRole('menuitem', CANCEL_RESERVATION))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', CANCEL_RESERVATION))

    await waitFor(() => {
      expect(api.calls('post', STATUS)).toHaveLength(1)
    })
    expect(api.calls('post', STATUS)[0]?.params).toEqual({ value: 'cancelled' })
  })
})
