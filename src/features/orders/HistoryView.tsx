import { BackLink } from '@/components/BackLink'
import { DataTable } from '@/components/DataTable'
import { PageHeader } from '@/components/PageHeader'
import { TablePagination } from '@/components/TablePagination'
import { paths } from '@/services/paths'
import { HistoryFiltersBar } from './history/HistoryFiltersBar'
import { OrderSummary } from './history/OrderSummary'
import { useHistoryList } from './history/useHistoryList'
import { RetryQueryError } from '@/components/RetryQueryError'

/**
 * El historial de pedidos del encargado, con filtros y el detalle de cada uno.
 *
 * Se pagina en el servidor: un mes de pedidos no entra en una sola respuesta.
 * Arranca en el dia de hoy, que es lo que se revisa al cerrar la caja. Los
 * filtros son una barra suelta sobre la tabla, sin tarjetas alrededor: la
 * tabla ya es la superficie.
 */
export function HistoryView() {
  const { columns, filters, changeFilters, page, setPage, history, total, pages } = useHistoryList()

  return (
    <div className="flex flex-col gap-5">
      <BackLink to={paths.board.list} label="Tablero" />
      <PageHeader title="Historial de pedidos" description="Todos los pedidos: pagados, cancelados o en curso." />
      <section aria-label="Filtros">
        <HistoryFiltersBar value={filters} onChange={changeFilters} />
      </section>
      <section aria-labelledby="history-orders" className="flex flex-col gap-3">
        {/* Sin tarjeta no se ve el título, pero ordena los del detalle desplegado. */}
        <h2 id="history-orders" className="sr-only">Pedidos</h2>
        <p aria-live="polite" className="m-0 text-sm text-muted-foreground empty:hidden">
          {history.isSuccess ? `${String(total)} en total` : null}
        </p>
        {history.isError ? (
          <RetryQueryError error={history.error} fallback="No se pudo cargar el historial." onRetry={() => void history.refetch()} />
        ) : (
          <DataTable
            label="Historial de pedidos"
            columns={columns}
            data={history.data?.items ?? []}
            isLoading={history.isPending}
            emptyMessage="Ningún pedido coincide con los filtros."
            getRowId={(order) => String(order.id)}
            renderExpanded={(order) => <OrderSummary order={order} />}
          />
        )}
        {pages > 1 ? <TablePagination actual={page} total={pages} onChange={setPage} /> : null}
      </section>
    </div>
  )
}
