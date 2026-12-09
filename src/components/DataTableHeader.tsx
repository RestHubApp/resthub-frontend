import { flexRender, type RowData, type Table } from '@tanstack/react-table'

import type { features } from './dataTableModel'
import { TableHead, TableHeader, TableRow } from './ui/table'

interface DataTableHeaderProps<TData extends RowData> {
  readonly table: Table<typeof features, TData>
  /** Clases extra de cada celda, por id de columna. */
  readonly cellClasses: ReadonlyMap<string, string>
}

/**
 * La cabecera de la tabla de datos: una fila de títulos por grupo de columnas.
 *
 * El título hereda las clases de su columna (alineación, ancho mínimo), pero
 * nunca se parte: una columna cuyo texto puede partirse dejaba su título en
 * una palabra por línea en el celular («Mesa / o / cliente»).
 */
export function DataTableHeader<TData extends RowData>({ table, cellClasses }: DataTableHeaderProps<TData>) {
  return (
    <TableHeader>
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <TableHead key={header.id} className={`px-3 ${cellClasses.get(header.column.id) ?? ''} whitespace-nowrap`}>
              {flexRender(header.column.columnDef.header, header.getContext())}
            </TableHead>
          ))}
        </TableRow>
      ))}
    </TableHeader>
  )
}
