import type { paths } from "@/types/api";

type CustomerCvusResponse = paths["/admin/customers/{customer}/cvus"]["get"]["responses"][200]["content"]["application/json"];

type PendingCvuNoticeProps = {
  pendingCvu: CustomerCvusResponse["meta"]["pending_cvu"];
};

export function PendingCvuNotice({ pendingCvu }: PendingCvuNoticeProps) {
  if (!pendingCvu) return null;

  const date = new Date(pendingCvu.last_attempt_at).toLocaleString("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    dateStyle: "short",
    timeStyle: "short",
  });
  const failed = pendingCvu.status === "failed";

  return (
    <p
      role={failed ? "alert" : undefined}
      className={`mt-8 rounded-2xl border px-4 py-3 text-sm ${failed ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-border bg-muted text-muted-foreground"}`}
    >
      {failed
        ? `CVU creation failed after ${pendingCvu.attempts} attempts · last try ${date}`
        : `CVU creation pending · attempt ${pendingCvu.attempts} · last try ${date}`}
    </p>
  );
}
