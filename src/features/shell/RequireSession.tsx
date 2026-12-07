import { Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'

import type { AnyPermissionCode, Session, StaffSession } from '@/api/types'
import { currentHostname } from '@/services/currentHostname'
import { paths } from '@/services/paths'
import { isPlatformBlockedAt } from '@/services/tenantHost'
import { lazyNamed } from '@/components/lazyNamed'
import { hasPermission, useSession } from '@/store/session'
import { PlatformHostNotice } from './PlatformHostNotice'

// Se ve una vez por cuenta (o al cambiar los términos): no viaja en el paquete principal.
const TermsGate = lazyNamed(() => import('./TermsGate'), 'TermsGate')

interface RequireSessionProps {
  /** Permiso que exige la ruta. Sin el, basta con estar autenticado. */
  readonly permission?: AnyPermissionCode | undefined
}

function hasPendingTerms(account: Session): account is StaffSession {
  return account.kind === 'staff' && (!account.terms_accepted || !account.privacy_accepted) && !account.preview
}

/** Una ruta de la administración del sistema (permiso `platform.*`) fuera de `admin.<base>`. */
function isPlatformRouteElsewhere(permission: AnyPermissionCode | undefined): boolean {
  return permission?.startsWith('platform.') === true && isPlatformBlockedAt(currentHostname())
}

/**
 * Guarda de rutas.
 *
 * Es una comodidad de la interfaz, no una medida de seguridad: quien llegue
 * igual a la pantalla se encuentra con que el API le responde 401 o 403. La
 * autorizacion de verdad vive en el servidor. Sin el permiso, la guarda lleva
 * al inicio, que elige la primera pantalla que la cuenta si puede abrir. Es la
 * misma guarda para el personal y para la administración del sistema: lo que
 * cambia es el permiso (`platform.*` o los del restaurante).
 */
export function RequireSession({ permission }: RequireSessionProps) {
  const account = useSession((state) => state.account)
  const location = useLocation()

  // Con las direcciones por subdominio, `/plataforma/...` solo abre en `admin.<base>`.
  if (isPlatformRouteElsewhere(permission)) {
    return <PlatformHostNotice />
  }
  if (account === null) {
    return <Navigate to={paths.login} replace state={{ from: location.pathname }} />
  }
  // Ley N.º 29733: sin aceptar los términos vigentes no se trabaja. Una vista
  // previa no los acepta: quien mira no es el dueño de la cuenta.
  // La administración del sistema no trabaja con datos de clientes: no los acepta.
  if (hasPendingTerms(account)) {
    return (
      <Suspense fallback={null}>
        <TermsGate account={account} />
      </Suspense>
    )
  }
  if (permission !== undefined && !hasPermission(account, permission)) {
    return <Navigate to={paths.home} replace />
  }
  return <Outlet />
}
