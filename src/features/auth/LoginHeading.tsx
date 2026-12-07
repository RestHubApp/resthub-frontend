interface LoginHeadingProps {
  /** Nombre del local por cuyo subdominio se entra («Entrar a El Saborcito»). Sin él, el título general. */
  readonly restaurantName?: string | undefined
  /** Todavía se pide el nombre del local: se reserva su espacio para que nada salte. */
  readonly isLoading?: boolean
}

/** El título del acceso y una línea que dice con qué se entra. */
export function LoginHeading({ restaurantName, isLoading = false }: LoginHeadingProps) {
  const title = restaurantName === undefined ? 'Iniciar sesión' : `Entrar a ${restaurantName}`
  return (
    <div className="flex flex-col gap-2">
      <h1 className="m-0 font-heading text-3xl leading-tight font-bold text-foreground" aria-busy={isLoading}>
        {isLoading ? (
          <>
            <span className="inline-block h-[1.2em] w-56 max-w-full animate-pulse rounded bg-muted align-middle" aria-hidden="true" />
            <span className="sr-only">Cargando el local…</span>
          </>
        ) : (
          title
        )}
      </h1>
      <p className="m-0 text-base leading-relaxed text-muted-foreground">
        Entra con el correo de tu cuenta de RestHub.
      </p>
    </div>
  )
}
