import { Navigate, useLocation } from 'react-router'

import { currentHostname } from '@/services/currentHostname'
import { paths } from '@/services/paths'
import { isPreviewTab } from '@/services/tabStorage'
import { restaurantSlugFromHost } from '@/services/tenantHost'
import { LoginForm } from './LoginForm'
import { LoginHeading } from './LoginHeading'
import { LoginHelp } from './LoginHelp'
import { LoginLayout } from './LoginLayout'
import { LocalAccess } from './LocalAccess'

/**
 * A dónde ir después de entrar.
 *
 * La guarda de rutas deja la pantalla que se quiso abrir: quien vuelve tras una
 * sesión vencida sigue donde estaba en vez de empezar desde el inicio.
 */
function destinationOf(status: unknown): string {
  const from =
    typeof status === 'object' && status !== null && 'from' in status ? status.from : undefined
  return typeof from === 'string' && from.startsWith('/') && from !== paths.login ? from : paths.home
}

/**
 * Pantalla de acceso, la única: la misma para el personal de un restaurante y
 * para el equipo de RestHub. El servidor decide qué cuenta es; la interfaz solo
 * muestra lo que sus permisos dejan.
 */
export function LoginView() {
  const destination = destinationOf(useLocation().state)

  // Una pestaña de vista previa no es para entrar con una cuenta real: su
  // sesion se guardaria en la pestaña, no en el navegador.
  if (isPreviewTab()) {
    return <Navigate to={paths.home} replace />
  }

  const slug = restaurantSlugFromHost(currentHostname())
  if (slug !== null) {
    return <LocalAccess slug={slug} destination={destination} />
  }

  return (
    <LoginLayout>
      <LoginHeading />
      <LoginForm destination={destination} />
      <LoginHelp />
    </LoginLayout>
  )
}
