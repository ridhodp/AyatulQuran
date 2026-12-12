import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { StatusMessage } from '@/components/StatusMessage'
import { copy } from '@/lib/copy'
import { NotFoundPage } from './NotFoundPage'

/** Error boundary per route: jangan pernah menampilkan layar kosong. */
export function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  console.error(error)
  return (
    <div className="mx-auto max-w-[1120px] px-5 pt-16">
      <StatusMessage
        role="alert"
        action={
          <Link
            to="/"
            reloadDocument
            className="font-serif text-[18px] text-ink underline decoration-rubric underline-offset-4"
          >
            {copy.errors.backHome}
          </Link>
        }
      >
        {copy.errors.generic}
      </StatusMessage>
    </div>
  )
}
