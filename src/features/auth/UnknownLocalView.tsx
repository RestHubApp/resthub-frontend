import { FormMessage } from '@/components/FormMessage'
import { generalLoginUrl } from '@/services/tenantHost'

/** Lo que se ve en una dirección de local que no existe, está desactivada o es el local de muestra. */
export function UnknownLocalView() {
  return (
    <div className="flex flex-col gap-4">
      <FormMessage tone="error">Esta dirección no corresponde a ningún local.</FormMessage>
      <a className="text-base font-medium text-primary underline underline-offset-4" href={generalLoginUrl()}>
        Ir a la entrada general de RestHub
      </a>
    </div>
  )
}
