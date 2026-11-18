"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { ActionsMenu } from "./ActionsMenu";
import { DeactivateFeeButton } from "./DeactivateFeeButton";
import { ReactivateFeeButton } from "./ReactivateFeeButton";

type FeeActionsMenuProps = {
  feeId: string;
  title: string;
  active: boolean;
  deactivateAction?: ComponentProps<typeof DeactivateFeeButton>["action"];
  reactivateAction: ComponentProps<typeof ReactivateFeeButton>["action"];
};

export function FeeActionsMenu({ feeId, title, active, reactivateAction, deactivateAction }: FeeActionsMenuProps) {
  return (
    <ActionsMenu label="Fee actions" header={
      <p className="break-words text-sm font-semibold text-foreground">{title}</p>
    }>
      <div role="group" className="p-1.5">
        {active ? <><Link role="menuitem" tabIndex={-1} href={`/fees/${feeId}/edit`} className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
          View
        </Link>
        {deactivateAction && <DeactivateFeeButton feeId={feeId} action={deactivateAction} asMenuItem />}
        </> : <ReactivateFeeButton feeId={feeId} feeLabel={title} action={reactivateAction} asMenuItem />}
      </div>
    </ActionsMenu>
  );
}
