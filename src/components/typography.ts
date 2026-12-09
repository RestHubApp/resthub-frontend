/**
 * Los papeles tipográficos de los títulos.
 *
 * Cada título de la aplicación usa uno de estos, para que el mismo papel se
 * vea igual en cada pantalla: antes un título de sección o de diálogo tenía
 * tres interlineados distintos y un apartado, dos pesos. El color del texto
 * y lo propio de cada sitio (un ancho, un `sr-only`) se agregan al lado.
 */

/** El título de la pantalla, su único `h1`. */
export const PAGE_TITLE = 'm-0 font-heading text-2xl leading-tight font-bold text-foreground sm:text-3xl'

/** El título de una sección de la pantalla, de un diálogo o de una hoja. */
export const SECTION_TITLE = 'm-0 font-heading text-lg leading-snug font-semibold text-foreground'

/** El título de una tarjeta o de un ítem de una lista: un plato, un insumo, una columna. */
export const ITEM_TITLE = 'm-0 text-base font-semibold'

/** El título de un apartado dentro de una tarjeta, una hoja o un detalle. */
export const SUBSECTION_TITLE = 'm-0 text-sm font-semibold'

/** El rótulo de un grupo dentro de una lista: una zona de mesas, un tipo de pedido. */
export const GROUP_LABEL = 'm-0 text-sm font-semibold text-muted-foreground'
