import type { AnyFieldApi } from '@tanstack/react-form'

import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'

type FormTextFieldProps = {
  field: AnyFieldApi
  label: string
  id: string
  type?: React.HTMLInputTypeAttribute
  placeholder?: string
  autoComplete?: string
  hideLabel?: boolean
  onChange?: (value: string) => void
}

export function FormTextField({
  field,
  label,
  id,
  type = 'text',
  placeholder,
  autoComplete,
  hideLabel = false,
  onChange,
}: FormTextFieldProps) {
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      {hideLabel ? null : <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <Input
        id={id}
        name={field.name}
        type={type}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(event) => {
          const value = event.target.value
          if (onChange) {
            onChange(value)
            return
          }

          field.handleChange(value)
        }}
        aria-invalid={isInvalid}
        aria-label={hideLabel ? label : undefined}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
    </Field>
  )
}
