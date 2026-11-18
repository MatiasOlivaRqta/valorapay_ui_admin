type ActionToastProps = {
  role: "status" | "alert";
  variant: "success" | "warning" | "error";
  title: string;
  detail: string;
  autoClose: boolean;
  onDismiss: () => void;
};

const VARIANT_STYLES = {
  success: "border-[#34D399]/45 ring-[#34D399]/8 text-[#34D399]",
  warning: "border-[#F5A623]/45 ring-[#F5A623]/8 text-[#F5A623]",
  error: "border-[#F87171]/45 ring-[#F87171]/8 text-[#F87171]",
};

export function ActionToast({ role, variant, title, detail, autoClose, onDismiss }: ActionToastProps) {
  return (
    <div role={role} className={`fixed bottom-4 right-4 z-50 w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[14px] border bg-[#1A1F2E] p-4 ring-4 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ${VARIANT_STYLES[variant]}`}>
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-current/15">
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {variant === "success" ? <path d="m5 12 4 4L19 6" /> : variant === "warning" ? <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></> : <><circle cx="12" cy="12" r="9" /><path d="M12 7v6m0 4h.01" /></>}
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-white">{title}</p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#A8B3C7]">{detail}</p>
        </div>
        <button type="button" aria-label="Dismiss" onClick={onDismiss} className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#A8B3C7] hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current">
          <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
      </div>
      {autoClose && <>
        <style>{`@keyframes action-toast-countdown { from { transform: scaleX(1); } to { transform: scaleX(0); } }`}</style>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left animate-[action-toast-countdown_5s_linear_forwards] bg-current motion-reduce:hidden" />
      </>}
    </div>
  );
}
