import { useQuery } from '@tanstack/react-query'

import { publicRestaurantQuery } from '@/api/publicRestaurant'
import { errorStatus } from '@/services/apiError'
import { LoginForm } from './LoginForm'
import { LoginHeading } from './LoginHeading'
import { LoginHelp } from './LoginHelp'
import { LoginLayout } from './LoginLayout'
import { UnknownLocalView } from './UnknownLocalView'

/**
 * El acceso de un local (`<slug>.<base>`): muestra su nombre y manda su slug,
 * para que solo entre el personal de ese local. Una dirección que no es de
 * ningún local no muestra el formulario.
 */
export function LocalAccess({ slug, destination }: { readonly slug: string; readonly destination: string }) {
  const local = useQuery(publicRestaurantQuery(slug))
  const isUnknown = local.isError && errorStatus(local.error) === 404

  return (
    <LoginLayout>
      {isUnknown ? (
        <UnknownLocalView />
      ) : (
        <>
          <LoginHeading restaurantName={local.data?.name} isLoading={local.isPending} />
          <LoginForm destination={destination} restaurantSlug={slug} />
          <LoginHelp />
        </>
      )}
    </LoginLayout>
  )
}
