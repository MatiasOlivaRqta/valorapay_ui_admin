"use client";

import { useActionState, useEffect, useId, useState, type AriaRole, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "./IconButton";
import { PrimaryButton } from "./PrimaryButton";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

type Feedback = { role: AriaRole; message: string };
type ActionDialogProps<State extends { result?: string }> = {
  triggerLabel: string;
  triggerIcon?: ReactNode;
  tone?: "default" | "destructive" | "warning" | "success";
  title: ReactNode;
  description?: ReactNode;
  action: (prevState: State, formData: FormData) => Promise<State>;
  successResult: NonNullable<State["result"]>;
  messages: Partial<Record<NonNullable<State["result"]>, string | Feedback>>;
  submitLabel: string;
  pendingLabel: string;
  children?: (state: State, pending: boolean) => ReactNode;
  appearance?: "default" | "editor" | "confirmation";
  triggerStyle?: "default" | "primary" | "menuitem";
  triggerPending?: boolean;
  submitDisabled?: boolean;
  onOpen?: () => void;
};

const SECONDARY_BUTTON = "min-h-11 shrink-0 cursor-pointer rounded-full border border-border bg-muted px-4 py-2.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-border hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";
const EDITOR_CANCEL = "min-h-11 shrink-0 cursor-pointer rounded-full border border-border bg-transparent px-5 py-2.5 text-sm font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait motion-reduce:transition-none";
const CANCEL = "min-h-11 cursor-pointer rounded-full border border-border px-5 py-2.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary";

function getFeedback<State extends { result?: string }>(props: ActionDialogProps<State>, state: State): Feedback | undefined {
  if (!state.result || state.result === props.successResult) return;
  const message = props.messages[state.result as NonNullable<State["result"]>];
  return typeof message === "string" ? { role: "alert", message } : message;
}

function DialogFeedback({ feedback, appearance }: { feedback?: Feedback; appearance: ActionDialogProps<{ result?: string }>["appearance"] }) {
  if (!feedback) return null;
  if (appearance === "editor") {
    return (
      <div role={feedback.role} className="flex items-start gap-2.5 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
        <svg aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
        <span>{feedback.message}</span>
      </div>
    );
  }
  return <p role={feedback.role} className={appearance === "confirmation" ? undefined : "text-sm text-destructive"}>{feedback.message}</p>;
}

function ActionDialogForm<State extends { result?: string }>({ props, onClose, onPendingChange, onFeedback }: {
  props: ActionDialogProps<State>;
  onClose: () => void;
  onPendingChange: (pending: boolean) => void;
  onFeedback: (feedback: Feedback | undefined) => void;
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(async (prevState, formData) => {
    try {
      const nextState = await props.action(prevState, formData);
      onFeedback(getFeedback(props, nextState));
      if (nextState.result === props.successResult) onClose();
      return nextState;
    } finally {
      onPendingChange(false);
    }
  }, {} as Awaited<State>);
  useEffect(() => {
    onPendingChange(pending);
  }, [pending, onPendingChange]);
  const feedback = getFeedback(props, state);
  const confirmation = props.appearance === "confirmation";
  const buttons = (
    <>
      <button type="button" disabled={pending} onClick={onClose} className={confirmation ? SECONDARY_BUTTON : props.appearance === "editor" ? EDITOR_CANCEL : CANCEL}>Cancel</button>
      {confirmation ? (
        <button type="submit" disabled={pending || props.submitDisabled} aria-busy={pending} className={SECONDARY_BUTTON}>
          {pending ? props.pendingLabel : props.submitLabel}
        </button>
      ) : (
        <PrimaryButton type="submit" pending={pending} disabled={props.submitDisabled} pendingLabel={props.pendingLabel} className="w-auto! px-6">{props.submitLabel}</PrimaryButton>
      )}
    </>
  );

  return (
    <>
      <form action={formAction} className={confirmation ? "mt-4 flex flex-wrap gap-3" : "mt-6 space-y-6"}>
        {props.children?.(state, pending)}
        {confirmation ? buttons : (
          <>
            <DialogFeedback feedback={feedback} appearance={props.appearance} />
            <div className={props.appearance === "editor" ? "flex flex-wrap justify-end gap-3" : "flex justify-end gap-3"}>{buttons}</div>
          </>
        )}
      </form>
      {confirmation && <DialogFeedback feedback={feedback} appearance="confirmation" />}
    </>
  );
}

export function ActionDialog<State extends { result?: string }>(props: ActionDialogProps<State>) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const headingId = useId();
  const descriptionId = useId();
  const dialogRef = useDialogFocusTrap(open, setOpen);
  const editor = props.appearance === "editor";
  const confirmation = props.appearance === "confirmation";
  const openDialog = () => {
    setFeedback(undefined);
    props.onOpen?.();
    setOpen(true);
  };
  const closeDialog = () => setOpen(false);
  const heading = <h2 id={headingId} className={editor ? "font-display text-2xl font-bold" : "font-display text-2xl font-semibold"}>{props.title}</h2>;
  const description = props.description && <p id={descriptionId} className={editor ? "text-sm leading-relaxed text-muted-foreground" : "mt-2 text-sm text-muted-foreground"}>{props.description}</p>;

  return (
    <div className={confirmation ? undefined : "shrink-0"}>
      {props.triggerStyle === "menuitem" ? (
        <button type="button" role="menuitem" tabIndex={-1} disabled={pending} aria-busy={pending} className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait ${props.tone === "destructive" ? "text-destructive" : props.tone === "warning" ? "text-primary" : props.tone === "success" ? "text-success" : "text-foreground"}`} onClick={openDialog}>{props.triggerIcon}{props.triggerLabel}</button>
      ) : props.triggerStyle === "primary" ? (
        <PrimaryButton type="button" pending={pending} pendingLabel={props.pendingLabel} className="inline-flex items-center justify-center gap-2 px-5" onClick={openDialog}>
          {props.triggerIcon}{props.triggerLabel}
        </PrimaryButton>
      ) : props.triggerIcon ? (
        <IconButton label={props.triggerLabel} tone={props.tone === "destructive" ? "destructive" : "default"} disabled={props.triggerPending === false ? undefined : pending} aria-busy={props.triggerPending === false ? undefined : pending} onClick={openDialog} icon={props.triggerIcon} />
      ) : (
        <button type="button" disabled={pending} aria-busy={pending} className={SECONDARY_BUTTON} onClick={openDialog}>{props.triggerLabel}</button>
      )}
      {open && createPortal(
        <>
          <div aria-hidden="true" className="fixed inset-0 z-40 bg-black/50" />
          <dialog ref={dialogRef} open aria-modal="true" aria-labelledby={headingId} aria-describedby={props.description ? descriptionId : undefined} onCancel={(event) => {
            event.preventDefault();
            closeDialog();
          }} className={confirmation ? "fixed inset-0 z-50 m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg" : editor ? "fixed inset-0 z-50 m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-[480px] overflow-y-auto rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg sm:p-7" : "fixed inset-0 z-50 m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl border border-border bg-card p-6 text-foreground shadow-lg"}>
            {confirmation ? <><h2 id={headingId}>{props.title}</h2>{description}</> : editor ? (
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">{heading}{description}</div>
                <button type="button" aria-label="Close" className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" onClick={closeDialog}>
                  <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : <>{heading}{description}</>}
            <ActionDialogForm props={props} onClose={closeDialog} onPendingChange={setPending} onFeedback={setFeedback} />
          </dialog>
        </>,
        document.body,
      )}
      {!open && confirmation && <DialogFeedback feedback={feedback} appearance="confirmation" />}
    </div>
  );
}
