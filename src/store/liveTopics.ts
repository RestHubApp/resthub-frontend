import { currentUserQueryKey } from '@/api/auth'
import { billingQueryKey } from '@/api/billing'
import { cashQueryKey } from '@/api/cash'
import { customersQueryKey } from '@/api/customers'
import { lowStockQuery, orderNotesQueryKey, restockQuery } from '@/api/insights'
import { inventoryQueryKey } from '@/api/inventory'
import { menuQueryKey } from '@/api/menu'
import { ordersQueryKey } from '@/api/orders'
import { reservationsQueryKey } from '@/api/reservations'
import { restaurantQueryKey } from '@/api/restaurant'
import { tablesQueryKey } from '@/api/tables'

type QueryKeys = readonly (readonly unknown[])[]

/**
 * Lo que deja viejo un movimiento de stock: el inventario, qué platos quedan
 * «Sin insumos» en la carta y lo que hay que reponer en el panel. Lo usan el
 * canal y las mutaciones del inventario, para que quien hace el cambio y
 * quien lo ve de lejos relean lo mismo.
 */
export const STOCK_KEYS: QueryKeys = [inventoryQueryKey, menuQueryKey, lowStockQuery.queryKey, restockQuery.queryKey]

/** Lo que además de pedidos y mesas mueve un cobro o su anulación: la caja y el gasto del cliente. */
export const PAYMENT_KEYS: QueryKeys = [cashQueryKey, customersQueryKey]

/**
 * Qué consultas deja viejas cada tema del canal de avisos del servidor.
 *
 * Es la única lista: un tema que publica el backend y no está aquí no
 * refresca nada. Un aviso dice qué cambió, nunca los datos, así que cada tema
 * nombra todo lo que se calcula con eso, no solo su propia lista.
 */
export const KEYS_BY_TOPIC: Readonly<Record<string, QueryKeys>> = {
  // Un pedido mueve su mesa y, si se cobró, la caja y las visitas y el gasto de su cliente.
  orders: [ordersQueryKey, tablesQueryKey, ...PAYMENT_KEYS],
  // Se abrió o se cerró la caja: el cobro sabe si puede cobrar.
  cash: [cashQueryKey],
  menu: [menuQueryKey],
  stock: STOCK_KEYS,
  tables: [tablesQueryKey],
  reservations: [reservationsQueryKey],
  customers: [customersQueryKey],
  billing: [billingQueryKey],
  // Los ajustes del local deciden también qué platos se ofrecen (agotado automático).
  restaurant: [restaurantQueryKey, menuQueryKey],
  permissions: [currentUserQueryKey],
  // Solo llega al encargado: se clasificaron las notas de un pedido.
  insights: [orderNotesQueryKey],
}

/** Todo lo que el canal mantiene al día: se vuelve a pedir al reconectar. */
export const LIVE_KEYS: QueryKeys = [
  ...new Map(Object.values(KEYS_BY_TOPIC).flat().map((key) => [key.join('/'), key])).values(),
]
