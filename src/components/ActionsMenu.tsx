import { Icon, type IconGlyph } from './Icon'
import * as icons from './icons'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { useDeferredAction } from './useDeferredAction'

/** Una acción secundaria dentro del menú «⋯». */
export interface ActionsMenuItem {
  readonly label: string
  readonly icon?: IconGlyph
  readonly onSelect: () => void
  /** Una acción que quita algo: va en rojo y, por convención, al final. */
  readonly isDestructive?: boolean
  readonly isDisabled?: boolean
}

interface ActionsMenuProps {
  /** Nombre accesible del botón «⋯»: dice de qué fila o pedido son las acciones. */
  readonly label: string
  readonly items: readonly ActionsMenuItem[]
  /** El texto visible junto a los tres puntos; sin él, es solo el icono. */
  readonly text?: string
  /**
   * El alto de los botones de al lado, para que el «⋯» no quede más bajo que
   * ellos. Sin él, el botón es el compacto de las filas.
   */
  readonly size?: 'default' | 'lg' | undefined
}

const ICON_SIZES = { default: 'icon', lg: 'icon-lg' } as const

/** El tamaño del botón: con texto, el de los botones de al lado; sin texto, cuadrado. */
function triggerSize(text: string | undefined, size: ActionsMenuProps['size']) {
  if (text !== undefined) return size ?? 'default'
  return size === undefined ? 'icon-sm' : ICON_SIZES[size]
}

/**
 * Las acciones secundarias de una fila o de un pedido tras un botón «⋯».
 *
 * Deja a la vista una sola acción principal y evita las filas de botones que
 * se recortan en el celular. Las acciones destructivas se separan al final.
 */
export function ActionsMenu({ label, items, text, size }: ActionsMenuProps) {
  const regular = items.filter((item) => item.isDestructive !== true)
  const destructive = items.filter((item) => item.isDestructive === true)
  const { choose, onCloseAutoFocus } = useDeferredAction()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={triggerSize(text, size)}
          aria-label={label}
        >
          <Icon glyph={icons.more} size={18} />
          {text === undefined ? null : <span>{text}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={onCloseAutoFocus}>
        {regular.map((item) => renderEntry(item, choose))}
        {regular.length > 0 && destructive.length > 0 ? <DropdownMenuSeparator /> : null}
        {destructive.map((item) => renderEntry(item, choose))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function renderEntry(item: ActionsMenuItem, choose: (action: () => void) => void) {
  return (
    <DropdownMenuItem
      key={item.label}
      variant={item.isDestructive === true ? 'destructive' : 'default'}
      disabled={item.isDisabled === true}
      onSelect={() => {
        choose(item.onSelect)
      }}
    >
      {item.icon === undefined ? null : <Icon glyph={item.icon} size={16} />}
      <span>{item.label}</span>
    </DropdownMenuItem>
  )
}
