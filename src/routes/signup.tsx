import { Link, createFileRoute } from '@tanstack/react-router'

import { SignupForm } from '#/components/signup-form'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export const Route = createFileRoute('/signup')({ component: SignupPage })

function SignupPage() {
  return (
    <div className="container flex max-w-md flex-1 flex-col justify-center py-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Get started</CardTitle>
          <CardDescription>Create your profile in a few steps.</CardDescription>
        </CardHeader>
        <CardContent>
          <SignupForm />
        </CardContent>
        <CardFooter>
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="text-foreground underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
