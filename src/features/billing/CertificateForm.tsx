import { zodResolver } from '@hookform/resolvers/zod'

import type { BillingSettings } from '@/api/types'
import { FormMessage } from '@/components/FormMessage'
import { Button } from '@/components/ui/button'
import { onSubmit } from '@/hooks/formSubmit'
import { useAppForm } from '@/hooks/useAppForm'
import { billingErrorMessage } from '@/services/billingErrors'
import { CertificateFields } from './CertificateFields'
import { certificateSchema, type CertificateValues } from './certificateFile'
import { CertificateStatus } from './CertificateStatus'
import { useCertificateUpload } from './useCertificateUpload'
import { ITEM_TITLE } from '@/components/typography'

interface CertificateFormProps {
  readonly settings: BillingSettings
  readonly now: number
}

/**
 * El certificado digital con el que se firman los comprobantes: su estado y
 * cómo subir uno nuevo. El archivo se revisa y se lee en el navegador; la
 * contraseña solo sirve para abrirlo y el servidor no la guarda.
 */
export function CertificateForm({ settings, now }: CertificateFormProps) {
  const { register, handleSubmit, formState, reset } = useAppForm<CertificateValues>({
    resolver: zodResolver(certificateSchema),
    defaultValues: { password: '' },
  })
  const upload = useCertificateUpload(() => {
    reset()
  })

  return (
    <form noValidate className="flex flex-col gap-4" aria-labelledby="certificado-titulo" onSubmit={onSubmit(handleSubmit(({ file, password }) => {
      const [chosen] = file
      if (chosen !== undefined) upload.mutate({ file: chosen, password })
    }))}>
      <h3 id="certificado-titulo" className={ITEM_TITLE}>Certificado digital</h3>
      <CertificateStatus settings={settings} now={now} />
      <CertificateFields
        hasCertificate={settings.has_certificate}
        file={{ field: register('file'), error: formState.errors.file?.message }}
        password={{ field: register('password'), error: formState.errors.password?.message }}
      />
      {upload.isError ? <FormMessage tone="error">{billingErrorMessage(upload.error, 'No se pudo subir el certificado.')}</FormMessage> : null}
      <Button type="submit" variant="outline" className="self-end" disabled={upload.isPending}>
        {upload.isPending ? 'Subiendo…' : 'Subir certificado'}
      </Button>
    </form>
  )
}
