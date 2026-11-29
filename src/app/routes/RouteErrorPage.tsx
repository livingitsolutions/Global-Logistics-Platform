import { isRouteErrorResponse, useRouteError } from 'react-router';
import { Container } from '@/components/ui/Container';
import { Panel } from '@/components/ui/Panel';
import { ErrorState } from '@/components/ui/States';

/**
 * Route-level error boundary. Shows a generic message to users; technical
 * detail is only rendered in development builds to avoid leaking internals.
 */
export function RouteErrorPage() {
  const error = useRouteError();
  const detail = isRouteErrorResponse(error)
    ? `${String(error.status)} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error';

  return (
    <Container className="py-10">
      <Panel>
        <ErrorState
          title="This page failed to load"
          description={
            <>
              An unexpected error occurred. Reload the page to try again.
              {import.meta.env.DEV ? <span className="mt-2 block font-mono text-xs text-neutral-500">{detail}</span> : null}
            </>
          }
          action={
            <button
              type="button"
              onClick={() => {
                window.location.reload();
              }}
              className="inline-flex h-9 items-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700 focus-visible:focus-ring"
            >
              Reload page
            </button>
          }
        />
      </Panel>
    </Container>
  );
}
