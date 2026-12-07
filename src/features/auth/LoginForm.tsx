import { ErrorMessage } from '@/components/ErrorMessage'
import { FormMessage } from '@/components/FormMessage'
import { Icon } from '@/components/Icon'
import * as icons from '@/components/icons'
import { TwoFactorCodeField } from '@/components/TwoFactorCodeField'
import { Button } from '@/components/ui/button'
import { useCredentialsForm } from '@/hooks/useCredentialsForm'
import { useTwoFactorCode } from '@/hooks/useTwoFactorCode'
import { hasCode } from '@/services/apiError'
import { LoginFields } from './LoginFields'
import { PlatformElsewhereNotice } from './PlatformElsewhereNotice'
import { useLogin, withRestaurant } from './useLogin'

/**
 * La contraseña temporal venció (401 `temporary_password_expired`, ASVS 6.4.1):
 * volver a probarla no sirve, hay que pedir otra a quien la dio.
 */
const EXPIRED_TEMPORARY_NOTICE =
  'Tu contraseña temporal venció. Pide una nueva a quien te creó la cuenta: el encargado de tu local o, si administras el sistema, otra persona de la administración.'

interface LoginFormProps {
  /** Ruta a la que se va después de entrar. */
  readonly destination: string
  /** Slug del local por cuyo subdominio se entra: con él solo entra el personal de ese local. */
  readonly restaurantSlug?: string | undefined
}

/**
 * Formulario de acceso: valida, envía las credenciales y muestra el error del
 * servidor. Si la cuenta usa la verificación en dos pasos, el servidor pide el
 * código y aparece el campo para escribirlo.
 */
export function LoginForm({ destination, restaurantSlug }: LoginFormProps) {
  const access = useLogin(destination)
  const twoFactor = useTwoFactorCode()
  const { bind, errors, submit } = useCredentialsForm((credentials) => {
    if (twoFactor.isMissing()) return
    const withSlug = withRestaurant(credentials, restaurantSlug)
    access.mutate(
      twoFactor.isAskingCode ? { ...withSlug, otp_code: twoFactor.code } : withSlug,
      { onError: (error) => { if (hasCode(error, 'two_factor_required')) twoFactor.askCode() } },
    )
  })
  // Que pida el código no es un error: lo explica el campo que aparece.
  const hasFailed = access.isError && !hasCode(access.error, 'two_factor_required')

  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={submit}>
      <LoginFields bind={bind} errors={errors} />
      {twoFactor.isAskingCode ? <TwoFactorCodeField onChange={twoFactor.setCode} error={twoFactor.error} /> : null}

      <PlatformElsewhereNotice response={access.data} />
      {hasFailed && hasCode(access.error, 'temporary_password_expired') ? (
        <FormMessage tone="error">{EXPIRED_TEMPORARY_NOTICE}</FormMessage>
      ) : null}
      {hasFailed && !hasCode(access.error, 'temporary_password_expired') ? (
        <ErrorMessage error={access.error} fallback="No se pudo iniciar sesión. Inténtalo de nuevo." />
      ) : null}

      <Button type="submit" className="w-full" disabled={access.isPending}>
        <Icon glyph={icons.signIn} size={18} />
        <span>{access.isPending ? 'Entrando…' : 'Entrar'}</span>
      </Button>
    </form>
  )
}
