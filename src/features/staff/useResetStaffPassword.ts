import { useMutation, useQueryClient } from '@tanstack/react-query'

import { staffSessionsQueryKey } from '@/api/accountSecurity'
import { resetStaffPassword } from '@/api/staff'
import type { StaffResponse } from '@/api/types'
import { useNotifications } from '@/store/notifications'
import type { ResetPasswordValues } from './staffSchema'

/**
 * Restablecer la contraseña de otra cuenta. Con la contraseña nueva el
 * servidor cierra las sesiones que esa cuenta tenía abiertas, así que su
 * lista de sesiones se relee.
 */
export function useResetStaffPassword(account: StaffResponse, onDone: () => void) {
  const push = useNotifications((state) => state.push)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: ResetPasswordValues) => resetStaffPassword(account.id, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: staffSessionsQueryKey(account.id) })
      push({ tone: 'info', message: `Contraseña de ${account.full_name} restablecida.` })
      onDone()
    },
  })
}
