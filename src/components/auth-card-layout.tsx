import type { ReactNode } from 'react'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

type AuthCardLayoutProps = {
  title: string
  description: string
  footer: ReactNode
  children: ReactNode
}

export function AuthCardLayout({
  title,
  description,
  footer,
  children,
}: AuthCardLayoutProps) {
  return (
    <div className="container flex max-w-md flex-1 flex-col justify-center py-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter>{footer}</CardFooter>
      </Card>
    </div>
  )
}
