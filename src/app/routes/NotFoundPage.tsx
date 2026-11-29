import { Compass } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { PageHeader } from '@/components/shared/PageHeader';
import { Container } from '@/components/ui/Container';
import { Panel } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/States';

export function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <Container>
      <PageHeader title="Page not found" />
      <Panel>
        <EmptyState
          icon={<Compass className="size-5" />}
          title="This page does not exist"
          description={
            <>
              No page is available at <code className="font-mono text-neutral-700">{pathname}</code>. Check the address or use the
              navigation.
            </>
          }
          action={
            <Link
              to="/dashboard"
              className="inline-flex h-9 items-center rounded-md bg-brand-600 px-4 text-sm font-medium text-white shadow-xs hover:bg-brand-700 focus-visible:focus-ring"
            >
              Go to dashboard
            </Link>
          }
        />
      </Panel>
    </Container>
  );
}
