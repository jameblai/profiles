import { Link } from '@tanstack/react-router'

import { AuthCardLayout } from '#/components/auth-card-layout'
import { SignupForm } from '#/components/signup-form'

export function SignupPage() {
  return (
    <AuthCardLayout
      title="Get started"
      description="Create your profile in a few steps."
      footer={
        <p className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="text-foreground underline">
            Sign in
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthCardLayout>
  )
}
