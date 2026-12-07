import { FormMessage } from '@/components/FormMessage'
import { platformLoginUrl } from '@/services/tenantHost'

/** Lo que ve quien abre una ruta de plataforma fuera de `admin.<base>`: dónde entrar. */
export function PlatformHostNotice() {
  return (
    <div className="mx-auto my-auto flex w-full max-w-md flex-col gap-4 p-6">
      <h1 className="m-0 font-heading text-2xl leading-tight font-bold text-foreground">Otra dirección</h1>
      <FormMessage tone="error">La administración del sistema no se abre desde esta dirección.</FormMessage>
      <a className="text-base font-medium text-primary underline underline-offset-4" href={platformLoginUrl()}>
        Ir a la administración del sistema
      </a>
    </div>
  )
}
