// Regresión visual de lo que el encargado ve del día: el tablero, el
// historial, la cancelación, la caja, los comprobantes, las reservas y los
// clientes.
import { api, countPrints, issueSalesReceipt, id, sell } from '../support/management'
import { covers } from '../support/coverage'
import { openAs } from '../support/fixtures'
import { capture, captureWindow, expect, deadline, test } from './capture'
import { inKitchen } from './prepare'

test('VIS-06 el tablero, el historial, la cancelación, el comprobante y la caja del encargado', async ({
  page,
  restaurantWithCashRegister,
}) => {
  deadline(150_000)
  covers(
    'ruta:/tablero',
    'ruta:/tablero/historial',
    'dialogo:orders/CancelOrderDialog',
    'dialogo:orders/invoice/InvoiceDialog',
    'ruta:/comprobantes',
    'hoja:billing/FiscalDataSheet',
    'ruta:/comprobantes/:invoiceId/imprimir',
    'ruta:/caja',
    'dialogo:cash/CashSessionDialog',
    'confirmacion:cash/CloseCashButton',
  )
  const local = restaurantWithCashRegister
  const lomo = local.dish('Lomo saltado')
  const first = await sell(local, { table: local.table('1'), items: [{ dish: lomo }, { dish: local.dish('Chicha morada') }] })
  const second = await sell(local, {
    table: local.table('2'),
    items: [{ dish: local.dish('Ceviche clásico'), quantity: 2 }],
    method: 'yape',
    tip: '5.00',
  })
  const salesReceipt = await issueSalesReceipt(local, id(first))
  await inKitchen(local, local.table('3'), [{ dish: local.dish('Ají de gallina') }])
  // La hoja de impresión llama a `window.print()`: el diálogo del sistema no deja capturar en Firefox.
  await countPrints(page)

  await openAs(page, local.owner, '/tablero')
  await expect(page.getByRole('region', { name: 'En cocina: 1' })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'En vivo' })).toBeVisible()
  await capture(page, 'tablero')

  await page.getByRole('button', { name: 'Más acciones del pedido #3' }).click()
  await page.getByRole('menu', { name: 'Más acciones del pedido #3' }).getByRole('menuitem', { name: 'Cancelar pedido' }).click()
  const cancel = page.getByRole('dialog', { name: '¿Cancelar el pedido #3?' })
  await cancel.getByLabel('Motivo').fill('El cliente se fue')
  await captureWindow(cancel, 'dialogo-cancelar-pedido')
  await cancel.getByRole('button', { name: 'Volver' }).click()
  await expect(cancel).toBeHidden()

  await page.getByRole('link', { name: 'Historial' }).click()
  await expect(page.getByText('3 en total')).toBeVisible()
  await capture(page, 'tablero-historial', { mask: [page.getByLabel('Desde'), page.getByLabel('Hasta')] })

  await page.goto(`/pedidos/${String(id(second))}`)
  await page.getByRole('button', { name: 'Emitir boleta o factura' }).click()
  const invoice = page.getByRole('dialog', { name: 'Comprobante del pedido #2' })
  await captureWindow(invoice, 'dialogo-comprobante')
  await invoice.getByRole('button', { name: 'Cancelar' }).click()
  await expect(invoice).toBeHidden()

  await page.goto('/comprobantes')
  await expect(page.getByRole('heading', { name: 'Emitidos' })).toBeVisible()
  await expect(page.getByText(salesReceipt.code)).toBeVisible()
  await capture(page, 'comprobantes')
  await page.getByRole('button', { name: /Datos fiscales/u }).click()
  await captureWindow(page.getByRole('dialog', { name: 'Datos fiscales' }), 'hoja-datos-fiscales')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Datos fiscales' })).toBeHidden()

  await page.goto(`/comprobantes/${String(id(salesReceipt))}/imprimir`)
  await expect(page.getByText(salesReceipt.code).first()).toBeVisible()
  await capture(page, 'comprobante-imprimir')

  await page.goto('/caja')
  await expect(page.getByRole('heading', { name: 'Turno en curso' })).toBeVisible()
  await expect(page.getByText('Pedidos cobrados')).toBeVisible()
  await capture(page, 'caja')

  await page.getByLabel('Efectivo contado').fill('140.00')
  await page.getByRole('button', { name: 'Cerrar caja', exact: true }).click()
  const closing = page.getByRole('alertdialog', { name: '¿Cerrar la caja?' })
  await expect(closing).toContainText('S/ 140.00')
  await captureWindow(closing, 'confirmar-cerrar-caja')
  await closing.getByRole('button', { name: 'Cancelar' }).click()
  await expect(closing).toBeHidden()

  await page.getByRole('button', { name: /Abierta · abrió Encargada Prueba/u }).click()
  const shift = page.getByRole('dialog', { name: /^Turno de caja/u })
  await expect(shift.getByText('Cargando el arqueo…')).toBeHidden()
  // El número del turno es el id de la base: cambia con cada restaurante.
  await captureWindow(shift, 'dialogo-turno-de-caja', [shift.getByRole('heading', { name: /^Turno de caja/u })])
})

test('VIS-17 la caja cerrada y la ventana para abrirla', async ({ page, local }) => {
  deadline(60_000)
  covers('dialogo:cash/CashClosedPrompt')
  await openAs(page, local.owner, '/caja')
  await expect(page.getByText('La caja está cerrada')).toBeVisible()
  await capture(page, 'caja-cerrada')

  await page.getByRole('button', { name: 'Abrir caja' }).click()
  await captureWindow(page.getByRole('dialog', { name: 'Abrir caja' }), 'dialogo-abrir-caja')
})

test('VIS-07 las reservas y los clientes con sus ventanas', async ({ page, local }) => {
  deadline(120_000)
  covers(
    'ruta:/reservas',
    'dialogo:reservations/ReservationDialog',
    'ruta:/clientes',
    'dialogo:customers/CustomerDialog',
    'hoja:customers/CustomerSheetContent',
    'confirmacion:customers/CustomerRights',
    'confirmacion:reservations/ReservationActions',
  )
  // Un día fijo y lejano: una reserva de hoy a las 20:00 ya pasó si la prueba
  // corre de noche, y con «mañana» el día que muestra la pantalla («martes 21»,
  // «miércoles 22») cambiaba de largo y movía la captura en el celular.
  const day = '2030-01-15'
  await api(local).post('/reservations', {
    customer_name: 'Lucía Paredes',
    phone: '987111222',
    party_size: 4,
    duration_minutes: 90,
    notes: 'Cumpleaños',
    reserved_for: `${day}T20:00:00-05:00`,
    table_id: local.table('2').id,
  })
  await api(local).post('/customers', {
    consent: true,
    name: 'Ana Torres',
    phone: '999888777',
    email: 'ana@correo.pe',
    address: 'Jr. Junín 450',
    reference: 'Casa verde',
    notes: 'Prefiere la mesa de la ventana',
  })

  await openAs(page, local.owner, '/reservas')
  await page.getByRole('main').getByLabel('Día', { exact: true }).fill(day)
  await expect(page.getByText('Lucía Paredes')).toBeVisible()
  await capture(page, 'reservas', { mask: [page.getByLabel('Día')] })

  await page.getByRole('button', { name: 'Más acciones de la reserva de Lucía Paredes' }).click()
  await page.getByRole('menuitem', { name: 'Cancelar la reserva' }).click()
  const cancelReservation = page.getByRole('alertdialog', { name: /^¿Cancelar la reserva de Lucía Paredes/u })
  await captureWindow(cancelReservation, 'confirmacion-cancelar-reserva')
  await cancelReservation.getByRole('button', { name: 'Volver' }).click()
  await expect(cancelReservation).toBeHidden()

  await page.getByRole('button', { name: 'Nueva reserva' }).click()
  const reservation = page.getByRole('dialog', { name: 'Nueva reserva' })
  await reservation.getByLabel('A nombre de').fill('Carlos Ruiz')
  await captureWindow(reservation, 'dialogo-reserva', [reservation.getByLabel('Día'), reservation.getByLabel('Hora')])
  await reservation.getByRole('button', { name: 'Cancelar' }).click()
  await expect(reservation).toBeHidden()

  await page.goto('/clientes')
  await expect(page.getByRole('heading', { name: '1 cliente' })).toBeVisible()
  await capture(page, 'clientes')

  await page.getByRole('button', { name: 'Nuevo cliente' }).click()
  const registration = page.getByRole('dialog', { name: 'Nuevo cliente' })
  await captureWindow(registration, 'dialogo-cliente')
  await registration.getByRole('button', { name: 'Cancelar' }).click()
  await expect(registration).toBeHidden()

  await page.getByRole('button', { name: /Ana Torres/u }).click()
  const card = page.getByRole('dialog', { name: 'Ana Torres' })
  await expect(card.getByText('Prefiere la mesa de la ventana')).toBeVisible()
  await captureWindow(card, 'hoja-cliente')

  await card.getByRole('button', { name: 'Borrar sus datos' }).click()
  const remove = page.getByRole('alertdialog', { name: '¿Borrar los datos de Ana Torres?' })
  await captureWindow(remove, 'confirmacion-borrar-cliente')
  await remove.getByRole('button', { name: 'Cancelar' }).click()
  await expect(remove).toBeHidden()
})
