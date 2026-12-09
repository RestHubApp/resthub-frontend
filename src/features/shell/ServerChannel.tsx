import { useLiveQueries } from '@/store/liveQueries'
import { useStaffAccount } from '@/store/session'
import { AccessAlert } from './AccessAlert'
import { DataAccessAlert } from './DataAccessAlert'

/**
 * Lo que cuelga del canal de avisos del servidor, una sola vez para todas las
 * pantallas: los datos del local al día (cuando otra persona cambia algo, lo
 * que está en pantalla se vuelve a pedir) y los avisos de seguridad (muchas
 * fichas abiertas y un acceso desde un lugar nuevo).
 */
export function ServerChannel() {
  // La administración del sistema no tiene un local cuyos datos seguir.
  useLiveQueries(useStaffAccount() !== null)

  return (
    <>
      <DataAccessAlert />
      <AccessAlert />
    </>
  )
}
