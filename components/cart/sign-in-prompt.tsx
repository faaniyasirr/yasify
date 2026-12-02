import Link from 'next/link'
import { LockIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'

export function SignInPrompt() {
  return (
    <Empty className="border bg-card py-20">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <LockIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="font-serif text-3xl font-medium">
          Sign in to continue
        </EmptyTitle>
        <EmptyDescription>
          Your cart and orders are saved to your Yasify account.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          size="lg"
          className="px-6 tracking-wide"
          render={<Link href="/login" />}
          nativeButton={false}
        >
          Sign in or create account
        </Button>
      </EmptyContent>
    </Empty>
  )
}
