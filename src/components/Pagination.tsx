import Link from "next/link";
import type { paths } from "@/types/api";

type PaginationProps = Pick<
  paths["/admin/customers"]["get"]["responses"][200]["content"]["application/json"]["meta"],
  "current_page" | "last_page"
> & {
  search?: string;
  deleted?: string;
  transfer?: string;
  active?: string;
  pathname?: string;
  customer_id?: string;
  customer_email?: string;
  type?: string;
  method?: string;
  cvu_id?: string;
};

const linkClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-card px-4 py-2.5 text-sm font-medium transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

const disabledClassName =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground opacity-50";

export function Pagination({ current_page, last_page, search, deleted, transfer, active, pathname = "/customers", customer_id, customer_email, type, method, cvu_id }: PaginationProps) {
  if (last_page <= 1) {
    return null;
  }

  function pageHref(page: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (deleted) params.set("deleted", deleted);
    if (transfer) params.set("transfer", transfer);
    if (active) params.set("active", active);
    if (customer_id) params.set("customer_id", customer_id);
    if (customer_email) params.set("customer_email", customer_email);
    if (type) params.set("type", type);
    if (method) params.set("method", method);
    if (cvu_id) params.set("cvu_id", cvu_id);
    params.set("page", String(page));
    return `${pathname}?${params.toString()}`;
  }

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        Page {current_page} of {last_page}
      </p>
      <div className="flex items-center gap-3">
        {current_page <= 1 ? (
          <span aria-disabled="true" className={disabledClassName}>Previous</span>
        ) : (
          <Link href={pageHref(current_page - 1)} className={linkClassName}>Previous</Link>
        )}
        {current_page >= last_page ? (
          <span aria-disabled="true" className={disabledClassName}>Next</span>
        ) : (
          <Link href={pageHref(current_page + 1)} className={linkClassName}>Next</Link>
        )}
      </div>
    </nav>
  );
}
