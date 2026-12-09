// HU27: el encargado abre la caja con el efectivo inicial, ve el arqueo en
// curso, la cierra contando el cajón y revisa los turnos anteriores.
import type { CurrentCash, OwnRestaurant } from '../../src/api/types'
import { covers } from '../support/coverage'
import { openAs, notice, evidence, expect, test } from '../support/fixtures'
import { api, failureServer, soles, sell } from '../support/management'

// Cada prueba es un recorrido largo de la pantalla con datos preparados por el
// API; con la máquina compartida por otras suites pasan de los 45 s por omisión.
test.beforeEach(() => {
  test.slow()
})

test('GES-01 el encargado abre la caja, ve el efectivo esperado, la cierra con el arqueo y revisa el turno en el historial', async ({ page, local }) => {
  covers(
    'confirmacion:cash/CloseCashButton',
    'ruta:/caja',
    'dialogo:cash/CashSessionDialog',
    'dialogo:cash/CashClosedPrompt',
    'funcion:caja.abrir',
    'funcion:caja.arqueo-en-curso',
    'funcion:caja.diferencia-en-vivo',
    'funcion:caja.cerrar',
    'funcion:caja.historial',
    'funcion:caja.ver-turno',
    'funcion:caja.sin-caja-no-se-cobra',
    'estado:caja.historial-vacio',
  )
  await openAs(page, local.owner, '/caja')
  await expect(page.getByRole('heading', { level: 1, name: 'Caja' })).toBeVisible()
  await expect(page.getByText('Todavía no hay turnos de caja')).toBeVisible()

  // Con la caja cerrada hay un solo botón; el formulario se abre en una ventana.
  await expect(page.getByLabel('Efectivo inicial')).toHaveCount(0)
  await page.getByRole('button', { name: 'Abrir caja' }).click()
  const opening = page.getByRole('dialog', { name: 'Abrir caja' })
  await opening.getByLabel('Efectivo inicial').fill('150')
  await opening.getByLabel('Nota (opcional)').fill('Turno de la mañana')
  await opening.getByRole('button', { name: 'Abrir caja' }).click()
  await expect(notice(page, /Caja abierta con S\/\s*150\.00\. Ya se puede cobrar\./u)).toBeVisible()
  const inProgress = page.getByRole('heading', { name: 'Turno en curso' }).locator('xpath=../../..')
  await expect(inProgress).toContainText(soles('150.00'))
  await expect(inProgress.getByText('Todavía no hay cobros en este turno.')).toBeVisible()
  await evidence(page, 'ges-01-1-caja-abierta')

  // Dos cobros del salón: uno en efectivo con propina y otro con Yape.
  await sell(local, { table: local.table('1'), items: [{ dish: local.dish('Lomo saltado') }], tip: '3.00' })
  await sell(local, { table: local.table('2'), items: [{ dish: local.dish('Ají de gallina') }], method: 'yape' })
  const actual = (await api(local).get<CurrentCash>('/cash/current')).session
  expect(actual?.summary?.expected_cash).toBe('185.00')

  // El arqueo se actualiza solo con los cobros (canal de pedidos).
  const tile = (name: string) => inProgress.getByRole('term').filter({ hasText: name }).locator('xpath=..')
  await expect(tile('Ventas del turno')).toContainText(soles('56.00'))
  await expect(tile('Pedidos cobrados')).toContainText('2')
  await expect(tile('Propinas')).toContainText(soles('3.00'))
  await expect(tile('Efectivo esperado')).toContainText(soles('185.00'))
  const media = page.getByRole('table', { name: 'Por medio de pago' })
  await expect(media.getByRole('row', { name: /Efectivo/u })).toContainText(soles('32.00'))
  await expect(media.getByRole('row', { name: /Yape/u })).toContainText(soles('24.00'))
  const tips = page.getByRole('table', { name: /Propinas por mesero/u })
  await expect(tips.getByRole('row', { name: /Mesero Prueba/u })).toContainText(soles('3.00'))
  await evidence(page, 'ges-01-2-arqueo-en-curso')

  // La diferencia se ve mientras se cuenta.
  const cash = page.getByLabel('Efectivo contado')
  await expect(page.getByText(/Esperado: S\/\s*185\.00/u)).toBeVisible()
  const difference = page.getByText('Diferencia', { exact: true }).locator('xpath=..')
  await expect(difference).toContainText('por calcular')
  await cash.fill('190')
  await expect(difference).toContainText(/Sobran S\/\s*5\.00/u)
  await cash.fill('185')
  await expect(difference).toContainText('Cuadra')
  await cash.fill('183.50')
  await expect(difference).toContainText(/Faltan S\/\s*1\.50/u)
  await page.getByLabel('Nota (opcional)').fill('Faltó sencillo')
  await evidence(page, 'ges-01-3-diferencia')
  // Cerrar mueve dinero: se confirma con el monto y la diferencia a la vista.
  await page.getByRole('button', { name: 'Cerrar caja' }).click()
  const confirm = page.getByRole('alertdialog', { name: '¿Cerrar la caja?' })
  await expect(confirm).toContainText(/S\/\s*183\.50 contados \(Faltan S\/\s*1\.50\)/u)
  await evidence(page, 'ges-01-4-confirmar-cierre')
  await confirm.getByRole('button', { name: 'Cancelar' }).click()
  await expect(confirm).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Turno en curso' })).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar caja' }).click()
  await confirm.getByRole('button', { name: 'Cerrar caja' }).click()
  await expect(notice(page, /Caja cerrada\. Faltan S\/\s*1\.50\./u)).toBeVisible()
  await expect(page.getByText('La caja está cerrada')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Turno en curso' })).toBeHidden()

  // Sin caja abierta, el servidor no deja cobrar.
  await expect(sell(local, { table: local.table('3'), items: [{ dish: local.dish('Chicha morada') }] })).rejects.toThrow(
    /La caja está cerrada/u,
  )

  // El turno queda en el historial con su diferencia, y se abre su arqueo firmado.
  const shift = page.getByRole('button', { name: /Cerró Encargada Prueba · abrió Encargada Prueba/u })
  await expect(shift).toContainText(soles('185.00'))
  await expect(shift).toContainText(/Diferencia -S\/\s*1\.50/u)
  await shift.click()
  const dialog = page.getByRole('dialog', { name: /Turno de caja \d+/u })
  await expect(dialog).toBeVisible()
  await expect(dialog).toContainText(/Contado S\/\s*183\.50 · diferencia -S\/\s*1\.50/u)
  await expect(dialog).toContainText('Nota: Faltó sencillo')
  await expect(dialog.getByRole('table', { name: 'Por medio de pago' })).toContainText('Yape')
  await evidence(page, 'ges-01-4-turno-cerrado')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()

  const sessions = await api(local).list('/cash/sessions')
  expect(sessions[0]).toMatchObject({ is_open: false, counted_cash: '183.50', expected_cash: '185.00', difference: '-1.50' })
})

test('GES-02 el encargado valida el monto inicial, cambia el tope de descuento del mesero y ve el aviso de pedidos sin cobrar', async ({ page, local }) => {
  covers(
    'desplegable:components/CollapsibleHeading',
    'funcion:caja.validar-monto',
    'funcion:caja.tope-descuento',
    'funcion:caja.aviso-pedidos-sin-cobrar',
  )
  await openAs(page, local.owner, '/caja')
  await page.getByRole('button', { name: 'Abrir caja' }).click()
  const opening = page.getByRole('dialog', { name: 'Abrir caja' })
  await opening.getByRole('button', { name: 'Abrir caja' }).click()
  await expect(opening.getByText('Escribe el monto')).toBeVisible()
  await opening.getByLabel('Efectivo inicial').fill('cien')
  await opening.getByRole('button', { name: 'Abrir caja' }).click()
  await expect(opening.getByText('Escribe un monto como 150 o 150.50')).toBeVisible()
  await expect(opening.getByLabel('Efectivo inicial')).toHaveAttribute('aria-invalid', 'true')
  await evidence(page, 'ges-02-1-monto-invalido')
  await page.keyboard.press('Escape')
  await expect(opening).toBeHidden()

  // El tope del mesero vive plegado: se abre, se cambia y se vuelve a plegar.
  const collapsible = page.getByRole('button', { name: 'Descuentos del mesero' })
  await expect(collapsible).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByLabel('Descuento máximo del mesero (%)')).toBeHidden()
  await collapsible.click()
  await expect(collapsible).toHaveAttribute('aria-expanded', 'true')
  const cap = page.getByLabel('Descuento máximo del mesero (%)')
  await expect(cap).toHaveValue('10.00')
  const save = page.getByRole('button', { name: 'Guardar tope' })
  await expect(save).toBeDisabled()
  await cap.fill('150')
  await expect(cap).toHaveAttribute('aria-invalid', 'true')
  await expect(save).toBeDisabled()
  await cap.fill('15')
  await save.click()
  await expect(notice(page, /El mesero descuenta hasta 15\.0 %/u)).toBeVisible()
  await expect.poll(async () => (await api(local).get<OwnRestaurant>('/restaurant')).max_waiter_discount_percent).toBe('15.00')
  await evidence(page, 'ges-02-2-tope')
  await collapsible.click()
  await expect(cap).toBeHidden()

  // Con un pedido abierto, cerrar avisa que queda para el turno siguiente.
  await page.getByRole('button', { name: 'Abrir caja' }).click()
  await opening.getByLabel('Efectivo inicial').fill('80,50')
  await opening.getByRole('button', { name: 'Abrir caja' }).click()
  await expect(notice(page, /Caja abierta con S\/\s*80\.50/u)).toBeVisible()
  await api(local, local.waiter).post('/orders', {
    type: 'dine_in',
    table_id: local.table('3').id,
    items: [{ menu_item_id: local.dish('Chicha morada').id, quantity: 1, notes: '' }],
  })
  await page.reload()
  await expect(page.getByText(/Hay 1 pedido sin cobrar\.\s*Puedes cerrar igual/u)).toBeVisible()
  await page.getByLabel('Efectivo contado').fill('80.50')
  await expect(page.getByText('Cuadra')).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar caja' }).click()
  await page.getByRole('alertdialog', { name: '¿Cerrar la caja?' }).getByRole('button', { name: 'Cerrar caja' }).click()
  await expect(notice(page, 'Caja cerrada. Cuadra.')).toBeVisible()
  await expect(page.getByRole('button', { name: /Cerró Encargada Prueba/u })).toContainText('Cuadró')
})

test('GES-03 el historial de turnos se pagina y la caja avisa si el servidor falla', async ({ page, local }) => {
  covers('funcion:caja.historial-paginar', 'estado:caja.error', 'estado:caja.historial-error')
  const owner = api(local)
  for (let shift = 1; shift <= 11; shift += 1) {
    await owner.post('/cash/open', { opening_amount: String(shift), notes: '' })
    await owner.post('/cash/close', { counted_cash: String(shift), notes: '' })
  }
  await openAs(page, local.owner, '/caja')
  const historySection = page.getByRole('heading', { name: 'Turnos anteriores' }).locator('xpath=../../..')
  const pagination = historySection.getByRole('navigation', { name: 'Paginación' })
  await expect(pagination).toContainText('Página 1 de 2')
  await expect(historySection.getByRole('button', { name: /Cerró Encargada Prueba/u })).toHaveCount(10)
  await expect(pagination.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  await pagination.getByRole('button', { name: 'Siguiente' }).click()
  await expect(pagination).toContainText('Página 2 de 2')
  await expect(historySection.getByRole('button', { name: /Cerró Encargada Prueba/u })).toHaveCount(1)
  await expect(historySection.getByRole('button', { name: /Cerró Encargada Prueba/u })).toContainText(soles('1.00'))
  await expect(pagination.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  await evidence(page, 'ges-03-1-historial-pagina-2')
  await pagination.getByRole('button', { name: 'Anterior' }).click()
  await expect(pagination).toContainText('Página 1 de 2')

  // Si el servidor falla, cada bloque lo dice en vez de quedarse cargando.
  await failureServer(page, '/cash/current')
  await failureServer(page, '/cash/sessions')
  await page.reload()
  await expect(page.getByText('No se pudo cargar la caja.')).toBeVisible()
  await expect(page.getByText('No se pudieron cargar los turnos.')).toBeVisible()
  await evidence(page, 'ges-03-2-error')
})
