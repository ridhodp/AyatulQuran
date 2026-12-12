import { Link } from 'react-router'
import { StatusMessage } from '@/components/StatusMessage'
import { copy } from '@/lib/copy'

export function NotFoundPage({ message = copy.notFound.body }: { message?: string }) {
  return (
    <div className="pt-16">
      <title>{`${copy.notFound.heading} · ${copy.appName}`}</title>
      <StatusMessage
        title={copy.notFound.heading}
        action={
          <Link
            to="/"
            className="font-serif text-[18px] text-ink underline decoration-rubric underline-offset-4"
          >
            {copy.errors.backHome}
          </Link>
        }
      >
        {message}
      </StatusMessage>
    </div>
  )
}
