import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { CustomerTabs } from "@/components/CustomerTabs";

type CustomerLayoutProps = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

async function CustomerNavigation({ params }: Pick<CustomerLayoutProps, "params">) {
  const { id } = await params;
  return <CustomerTabs customerId={id} />;
}

export default function CustomerLayout({ children, params }: CustomerLayoutProps) {
  return (
    <div className="min-h-dvh min-w-0 bg-background">
      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-8 sm:py-12">
        <Link href="/customers" className="-ml-3 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none">
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Back to customers
        </Link>
        <div className="mt-4">
          <Suspense fallback={
            <div aria-busy="true" className="h-13 w-44 rounded-full border border-border bg-muted motion-safe:animate-pulse">
              <span role="status" className="sr-only">Loading...</span>
            </div>
          }>
            <CustomerNavigation params={params} />
          </Suspense>
        </div>
        {children}
      </main>
    </div>
  );
}
