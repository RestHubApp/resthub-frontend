import { queryOptions } from '@tanstack/react-query'

import { send } from './client'
import type { PublicRestaurant } from './types'

/**
 * El nombre público de un local por su slug, sin sesión: lo usa la pantalla de
 * acceso del subdominio. Un local que no existe responde 404 y no se reintenta.
 */
export function publicRestaurantQuery(slug: string) {
  return queryOptions({
    queryKey: ['public-restaurant', slug] as const,
    queryFn: (): Promise<PublicRestaurant> =>
      send((client) => client.GET('/api/v1/public/restaurants/{slug}', { params: { path: { slug } } }), {
        withoutCredential: true,
        background: true,
      }),
    retry: false,
    staleTime: Infinity,
  })
}
