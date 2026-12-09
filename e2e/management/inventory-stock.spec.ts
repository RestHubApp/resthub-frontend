// HU15, HU16, HU19, HU34: los insumos y su stock. Compra, merma y ajuste
// desde la tabla, el libro de movimientos (kardex) con sus filtros y la
// alerta de stock bajo que desaparece sola al reponer.
import type { Ingredient, MenuResponse } from '../../src/api/types'
import { defined } from '../support/defined'
import { covers } from '../support/coverage'
import { openAs, notice, evidence, expect, test } from '../support/fixtures'
import { api } from '../support/management'

// Cada prueba es un recorrido largo de la pantalla con datos preparados por el
// API; con la máquina compartida por otras suites pasan de los 45 s por omisión.
test.beforeEach(() => {
  test.slow()
})

test('GES-04 el encargado registra una merma, dos ajustes y una compra, revisa el kardex y la alerta de stock bajo desaparece al reponer', async ({ page, local }) => {
  covers(
    'ruta:/inventario',
    'pestanas:inventory/InventoryTabs',
    'dialogo:inventory/StockActionDialog',
    'funcion:inventario.merma',
    'funcion:inventario.ajuste-conteo',
    'funcion:inventario.ajuste-diferencia',
    'funcion:inventario.compra',
    'funcion:inventario.compra-desde-alerta',
    'funcion:inventario.alerta-desaparece-al-reponer',
    'funcion:movimientos.kardex',
    'funcion:movimientos.filtrar-insumo',
    'funcion:movimientos.filtrar-tipo',
    'estado:movimientos.sin-resultados',
  )
  await openAs(page, local.owner, '/inventario')
  await expect(page.getByRole('heading', { level: 1, name: 'Inventario' })).toBeVisible()
  // Lo que hay que reponer se cuenta junto a los filtros; ya no hay banner ni pestaña de alertas.
  const ingredients = page.getByRole('tabpanel', { name: /Insumos/u })
  await expect(ingredients.getByText(', 1 por reponer')).toBeVisible()
  await expect(page.getByRole('tab', { name: /Alertas/u })).toHaveCount(0)
  await evidence(page, 'ges-04-1-inventario')

  // Merma: se pide el motivo y se ve cómo queda el stock antes de guardar.
  await ingredients.getByRole('button', { name: 'Más acciones de Cebolla roja' }).click()
  await page.getByRole('menu', { name: 'Más acciones de Cebolla roja' }).getByRole('menuitem', { name: 'Merma' }).click()
  const waste = page.getByRole('dialog', { name: 'Registrar merma: Cebolla roja' })
  await waste.getByLabel('Cantidad perdida', { exact: true }).fill('250')
  await expect(waste.getByText(/Hoy hay 3 kg → quedará en 2\.75 kg/u)).toBeVisible()
  await waste.getByRole('button', { name: 'Registrar merma' }).click()
  await expect(waste.getByText('Escribe el motivo de la merma')).toBeVisible()
  await waste.getByLabel('Motivo').fill('Se malogró en la cámara')
  await evidence(page, 'ges-04-2-merma')
  await waste.getByRole('button', { name: 'Registrar merma' }).click()
  await expect(notice(page, 'Merma registrada: Cebolla roja queda en 2.75 kg')).toBeVisible()
  await expect(waste).toBeHidden()
  await expect(ingredients.getByRole('row', { name: /Cebolla roja/u })).toContainText('2.75 kg')

  // Ajuste por conteo: se escribe lo que hay y el sistema calcula la diferencia.
  await ingredients.getByRole('button', { name: 'Más acciones de Lomo de res' }).click()
  await page.getByRole('menu', { name: 'Más acciones de Lomo de res' }).getByRole('menuitem', { name: 'Ajuste' }).click()
  const adjustment = page.getByRole('dialog', { name: 'Ajustar stock: Lomo de res' })
  await expect(adjustment.getByLabel('Conté lo que hay')).toBeChecked()
  await adjustment.getByLabel('Stock contado', { exact: true }).fill('4.8')
  await expect(adjustment.getByText(/Hoy hay 5 kg → quedará en 4\.8 kg/u)).toBeVisible()
  await expect(adjustment.getByLabel('Motivo', { exact: true })).toHaveValue('Conteo físico')
  await adjustment.getByRole('button', { name: 'Guardar ajuste' }).click()
  await expect(notice(page, 'Ajuste de −200 g: Lomo de res queda en 4.8 kg')).toBeVisible()

  // Ajuste por diferencia: sobra algo que no se había anotado.
  await ingredients.getByRole('button', { name: 'Más acciones de Lomo de res' }).click()
  await page.getByRole('menu', { name: 'Más acciones de Lomo de res' }).getByRole('menuitem', { name: 'Ajuste' }).click()
  await adjustment.getByText('Sé cuánto sobra o falta').click()
  await adjustment.getByLabel('La diferencia', { exact: true }).selectOption({ label: 'Sobra: sumar al stock' })
  await adjustment.getByLabel('Cantidad de la diferencia', { exact: true }).fill('150')
  await adjustment.getByLabel('Unidad de cantidad de la diferencia').selectOption('g')
  await expect(adjustment.getByText(/quedará en 4\.95 kg/u)).toBeVisible()
  await adjustment.getByLabel('Motivo', { exact: true }).fill('Bolsa sin registrar')
  await evidence(page, 'ges-04-3-ajuste')
  await adjustment.getByRole('button', { name: 'Guardar ajuste' }).click()
  await expect(notice(page, 'Ajuste de +150 g: Lomo de res queda en 4.95 kg')).toBeVisible()

  // «Solo bajo mínimo» deja lo que falta, con la compra en su fila; al reponer, sale solo.
  await ingredients.getByLabel('Solo bajo mínimo').check()
  const low = ingredients.getByRole('row', { name: /Culantro/u })
  await expect(low).toContainText('100 g')
  await expect(low).toContainText('200 g')
  await expect(low).toContainText('Bajo mínimo')
  await evidence(page, 'ges-04-4-alerta')
  await low.getByRole('button', { name: 'Compra de Culantro' }).click()
  const purchase = page.getByRole('dialog', { name: 'Registrar compra: Culantro' })
  await purchase.getByLabel('Cantidad comprada', { exact: true }).fill('0.5')
  await expect(purchase.getByLabel('Costo por kg (S/)')).toHaveValue('12')
  await expect(purchase.getByText(/Total S\/\s*6\.00 · sale a S\/\s*12\.00 por kg/u)).toBeVisible()
  await purchase.getByText('Total pagado', { exact: true }).click()
  await purchase.getByLabel('Total pagado (S/)').fill('7.50')
  await expect(purchase.getByText(/sale a S\/\s*15\.00 por kg/u)).toBeVisible()
  await expect(purchase.getByText(/Hoy hay 100 g → quedará en 600 g/u)).toBeVisible()
  await purchase.getByLabel('Nota (opcional)').fill('Mercado mayorista')
  await evidence(page, 'ges-04-5-compra')
  await purchase.getByRole('button', { name: 'Registrar compra' }).click()
  await expect(notice(page, 'Compra registrada: Culantro queda en 600 g')).toBeVisible()
  await expect(ingredients.getByText('Ningún insumo coincide con la búsqueda.')).toBeVisible()
  await expect(ingredients.getByText(', 1 por reponer')).toHaveCount(0)
  await evidence(page, 'ges-04-6-sin-alertas')

  // El kardex: cada movimiento, con quién y por qué, filtrable.
  await page.getByRole('tab', { name: /Movimientos/u }).click()
  const book = page.getByRole('tabpanel', { name: /Movimientos/u })
  await expect(book.getByRole('row')).toHaveCount(8)
  await book.getByLabel('Insumo').selectOption({ label: 'Culantro' })
  await expect(book.getByRole('row')).toHaveCount(3)
  await expect(book.getByRole('row', { name: /Mercado mayorista/u })).toContainText('+500 g')
  await expect(book.getByRole('row', { name: /Stock inicial/u })).toContainText('+100 g')
  await book.getByLabel('Tipo').selectOption({ label: 'Merma' })
  await expect(book.getByText('No hay movimientos con estos filtros.')).toBeVisible()
  await book.getByLabel('Insumo').selectOption({ label: 'Todos los insumos' })
  const row = book.getByRole('row', { name: /Se malogró en la cámara/u })
  await expect(row).toContainText('Cebolla roja')
  await expect(row).toContainText('−250 g')
  await expect(book.getByRole('row')).toHaveCount(2)
  await book.getByLabel('Tipo').selectOption({ label: 'Ajuste' })
  await expect(book.getByRole('row')).toHaveCount(3)
  await expect(book.getByRole('row', { name: /Bolsa sin registrar/u })).toContainText('+150 g')
  await evidence(page, 'ges-04-7-kardex')

  const stock = new Map((await api(local).list<Ingredient>('/inventory/ingredients')).map((i) => [i.name, i.stock]))
  expect(Object.fromEntries(stock)).toMatchObject({ 'Lomo de res': '4950.000', 'Cebolla roja': '2750.000', Culantro: '600.000' })
})

test('GES-57 el inventario abierto se actualiza solo cuando otro equipo registra una compra', async ({ page, local }) => {
  covers('funcion:inventario.en-vivo')
  await openAs(page, local.owner, '/inventario')
  const row = page.getByRole('tabpanel', { name: /Insumos/u }).getByRole('row', { name: /Cebolla roja/u })
  await expect(row).toContainText('3 kg')
  // El canal de avisos ya está abierto: el panel de conexión lo dice.
  await page.getByRole('button', { name: /^Conexión en vivo: en línea/u }).click()
  await expect(page.getByText('lo que ves se actualiza solo, en tiempo real')).toBeVisible()
  await page.keyboard.press('Escape')
  // Una marca en la ventana: si la página se recargara, se perdería.
  await page.evaluate(() => {
    Reflect.set(window, 'withoutReload', true)
  })

  // Desde otro equipo entra una compra de 1,25 kg.
  const all = await api(local).get<Ingredient[]>('/inventory/ingredients')
  const onion = defined(all.find((ingredient) => ingredient.name === 'Cebolla roja'))
  await api(local).post('/inventory/purchases', { ingredient_id: onion.id, quantity: '1250', unit_cost: '0.003', reason: 'Compra del mercado' })

  await expect(row).toContainText('4.25 kg')
  expect(await page.evaluate(() => Reflect.get(window, 'withoutReload') === true)).toBe(true)
  await evidence(page, 'ges-57-inventario-en-vivo')
})

test('GES-05 el encargado da de alta y edita un insumo, busca y filtra los bajos, y decide si los platos sin insumos se agotan solos', async ({ page, local }) => {
  covers(
    'hoja:inventory/StockRulesSheet',
    'funcion:inventario.nuevo-insumo',
    'funcion:inventario.editar-insumo',
    'funcion:inventario.buscar',
    'funcion:inventario.solo-bajo-minimo',
    'funcion:inventario.agotar-sin-insumos',
    'estado:inventario.sin-resultados',
  )
  await openAs(page, local.owner, '/inventario')
  await page.getByRole('button', { name: 'Nuevo insumo' }).click()
  const registration = page.getByRole('dialog', { name: 'Nuevo insumo' })
  await registration.getByRole('button', { name: 'Crear insumo' }).click()
  await expect(registration.getByText('Escribe el nombre del insumo')).toBeVisible()
  await registration.getByLabel('Nombre').fill('Limón')
  await registration.getByLabel('Cómo se mide').selectOption({ label: 'Peso (se cuenta en g y kg)' })
  await registration.getByLabel('Stock mínimo', { exact: true }).fill('2')
  await registration.getByLabel('Costo por kg (S/)').fill('4.20')
  await evidence(page, 'ges-05-1-nuevo-insumo')
  await registration.getByRole('button', { name: 'Crear insumo' }).click()
  await expect(notice(page, 'Insumo Limón creado.')).toBeVisible()
  const ingredients = page.getByRole('tabpanel', { name: /Insumos/u })
  const limon = ingredients.getByRole('row', { name: /Limón/u })
  await expect(limon).toContainText('Bajo mínimo')
  await expect(limon).toContainText('2 kg')
  await expect(limon).toContainText(/S\/\s*4\.20 por kg/u)
  await expect(ingredients.getByText(', 2 por reponer')).toBeVisible()

  // Editar: la unidad no se cambia; el mínimo sí.
  await ingredients.getByRole('button', { name: 'Más acciones de Limón' }).click()
  await page.getByRole('menu', { name: 'Más acciones de Limón' }).getByRole('menuitem', { name: 'Editar' }).click()
  const edit = page.getByRole('dialog', { name: 'Editar: Limón' })
  await expect(edit.getByText(/Se mide en/u)).toContainText('La unidad no se cambia')
  await expect(edit.getByLabel('Stock mínimo', { exact: true })).toHaveValue('2')
  await edit.getByLabel('Stock mínimo', { exact: true }).fill('0')
  await edit.getByRole('button', { name: 'Guardar' }).click()
  await expect(notice(page, 'Cambios guardados.')).toBeVisible()
  await expect(limon).toContainText('Suficiente')
  await expect(ingredients.getByText(', 1 por reponer')).toBeVisible()

  // Buscar y quedarse con lo que hay que reponer.
  const search = ingredients.getByLabel('Buscar insumo')
  await search.fill('CEBO')
  await expect(ingredients.getByText('1 de 4 insumos')).toBeVisible()
  await expect(ingredients.getByRole('row', { name: /Cebolla roja/u })).toBeVisible()
  await search.fill('pollo')
  await expect(ingredients.getByText('Ningún insumo coincide con la búsqueda.')).toBeVisible()
  await evidence(page, 'ges-05-2-sin-resultados')
  await search.fill('')
  await ingredients.getByLabel('Solo bajo mínimo').check()
  await expect(ingredients.getByText('1 de 4 insumos')).toBeVisible()
  await expect(ingredients.getByRole('row', { name: /Culantro/u })).toBeVisible()
  await expect(ingredients.getByRole('row', { name: /Limón/u })).toBeHidden()
  await ingredients.getByLabel('Solo bajo mínimo').uncheck()
  await expect(ingredients.getByText('4 insumos', { exact: true })).toBeVisible()

  // Sin lomo en stock, el Lomo saltado se agota solo; con la regla apagada, no.
  // Un ajuste y no una merma: 5 kg de lomo pasan el monto de aprobación y la merma quedaría pendiente.
  await api(local).post('/inventory/adjustments', { ingredient_id: defined(local.ingredients[0]).id, counted_stock: '0', reason: 'Se venció' })
  const lomoOutOfStock = async () => {
    const menu = (await api(local, local.waiter).get<MenuResponse>('/menu')).categories
    return menu.flatMap((c) => c.items).find((p) => p.name === 'Lomo saltado')?.out_of_stock
  }
  expect(await lomoOutOfStock()).toBe(true)
  // La regla vive en una hoja, que se abre desde la cabecera.
  await page.getByRole('button', { name: 'Reglas de stock' }).click()
  const rules = page.getByRole('dialog', { name: 'Reglas de stock' })
  const rule = rules.getByRole('checkbox', { name: /Marcar «Sin insumos» automáticamente/u })
  await expect(rule).toBeChecked()
  await rule.click()
  await expect(notice(page, 'Los platos ya no se agotan por el stock.')).toBeVisible()
  await expect(rule).not.toBeChecked()
  await expect.poll(lomoOutOfStock).toBe(false)
  await evidence(page, 'ges-05-3-regla')
  await rule.click()
  await expect(notice(page, 'Los platos sin insumos se agotan solos.')).toBeVisible()
  await expect.poll(lomoOutOfStock).toBe(true)
})
