import { FieldError } from '#/components/ui/field'

type FormAlertProps = {
  message: string
}

export function FormAlert({ message }: FormAlertProps) {
  return <FieldError>{message}</FieldError>
}
