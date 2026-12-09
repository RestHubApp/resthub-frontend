import { AllergyBadge } from '@/components/AllergyBadge'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import type { OrderNoteFlag } from '@/hooks/useOrderNoteFlags'

interface ItemNoteProps {
  readonly note: string
  /**
   * Cómo leyó la nota la clasificación (`flagFor` de `useOrderNoteFlags`).
   * Si menciona una alergia, la nota pasa a rojo y lleva el distintivo.
   */
  readonly flag?: OrderNoteFlag | undefined
  /** Texto antes de la nota: "Nota del pedido". Sin él, la nota es de un plato. */
  readonly label?: string
  /** Lo que pide el lugar donde va: el margen (`mt-1` bajo un plato) o el tamaño de letra. */
  readonly className?: string
}

// Del ancho de la nota (no una barra a lo ancho) y del tamaño de letra de la lista.
const BOX = 'm-0 w-fit max-w-full rounded-e-md border-s-4 py-1 ps-2 pe-2.5 font-medium text-foreground'

/**
 * La nota de un plato o del pedido, resaltada.
 *
 * "Sin cebolla" perdido entre los nombres de los platos es un plato devuelto,
 * o algo peor si es una alergia. Va como un papelito pegado al plato: fondo
 * ámbar propio, una franja a la izquierda y el texto oscuro, del ancho de la
 * nota y del tamaño de la lista (en la cocina se lee a distancia). Si es una
 * alergia, la franja y el fondo pasan a rojo y la nota empieza con el
 * distintivo "Alergia", no solo en rojo.
 */
export function ItemNote({ note, flag, label, className = '' }: ItemNoteProps) {
  if (note === '') {
    return null
  }
  const box = `${BOX} ${className}`
  const text = (
    <>
      {label === undefined ? <span className="sr-only">Nota: </span> : <span className="font-semibold">{label}: </span>}
      {note}
    </>
  )
  // Con alergia, el distintivo va en la línea de la nota y el texto sigue
  // debajo a todo el ancho: al lado del distintivo, en una tarjeta angosta,
  // quedaba en una columna.
  if (flag?.mentions_allergy === true) {
    return (
      <p className={`${box} border-destructive bg-destructive/10 dark:bg-destructive/15`}>
        <AllergyBadge flag={flag} withNote={false} className="me-1.5 align-[0.0625rem]" />
        <span className="break-words">{text}</span>
      </p>
    )
  }
  return (
    <p className={`${box} flex items-start gap-1.5 border-warning-border bg-warning-surface`}>
      {/* Centrado en la primera línea, a cualquier tamaño de letra. */}
      <span className="flex h-lh shrink-0 items-center text-warning">
        <Icon glyph={icons.note} size={16} />
      </span>
      <span className="min-w-0 break-words">{text}</span>
    </p>
  )
}
