import Link from "next/link";
import type { paths } from "@/types/api";

type PaginationProps = Pick<
  paths["/admin/customers"]["get"]["responses"][200]["content"]["application/json"]["meta"],
  "current_page" | "last_page"
>;

const linkClassName =
  "rounded-md border border-border px-3 py-2 text-sm font-medium transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none";

const disabledClassName =
  "rounded-md border border-border px-3 py-2 text-sm font-medium text-muted-foreground opacity-50";

export function Pagination({ current_page, last_page }: PaginationProps) {
  if (last_page <= 1) {
    return null;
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
          <Link href={`/customers?page=${current_page - 1}`} className={linkClassName}>Previous</Link>
        )}
        {current_page >= last_page ? (
          <span aria-disabled="true" className={disabledClassName}>Next</span>
        ) : (
          <Link href={`/customers?page=${current_page + 1}`} className={linkClassName}>Next</Link>
        )}
      </div>
    </nav>
  );
}
