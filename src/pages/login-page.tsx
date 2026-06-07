import { Link } from '@tanstack/react-router'

import { AuthCardLayout } from '#/components/auth-card-layout'
import { LoginForm } from '#/components/login-form'

export function LoginPage() {
  return (
    <AuthCardLayout
      title="Welcome back"
      description="Sign in to edit your profile."
      footer={
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-foreground underline">
            Create one
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthCardLayout>
  )
}
