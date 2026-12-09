import { reportSignOut } from '@/api/auth'
import type { Session } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { useSession } from '@/store/session'
import { ChangePasswordForm } from './ChangePasswordForm'
import { PAGE_TITLE } from '@/components/typography'

/**
 * La contraseña temporal (RFS-20): una cuenta creada o restablecida por otra
 * persona entra con una contraseña que esa persona conoce. Hasta cambiarla, el
 * servidor no deja hacer nada más; la pantalla tapa el armazón entero y solo
 * deja cambiarla o salir. Vale igual para la administración del sistema, cuya
 * primera contraseña sale del script de alta.
 */
export function TemporaryPasswordView({ account }: { readonly account: Session }) {
  const name = account.kind === 'staff' ? account.user.full_name : account.admin.full_name
  const signOut = () => {
    // Salir cierra también la sesión de este dispositivo en el servidor. Sin
    // token (recién recargada la página) la sesión va en la cookie.
    void reportSignOut(useSession.getState().token)
    useSession.getState().signOut()
  }

  return (
    <main id="contenido" className="flex min-h-dvh items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md gap-5 py-6">
        <CardHeader className="gap-2 px-6">
          <h1 className={PAGE_TITLE}>Cambia tu contraseña</h1>
          <p className="m-0 text-muted-foreground">
            {`${name}, entraste con una contraseña temporal que te dio otra persona. Elige una tuya para seguir: solo tú debes conocerla.`}
          </p>
        </CardHeader>
        <CardContent className="px-6">
          <ChangePasswordForm />
        </CardContent>
        <CardFooter className="flex justify-end px-6">
          <Button type="button" variant="outline" onClick={signOut}>
            Salir
          </Button>
        </CardFooter>
      </Card>
    </main>
  )
}
