"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { ResendVerificationEmailButton } from "./ResendVerificationEmailButton";
import { DeactivateCustomerButton } from "./DeactivateCustomerButton";
import { ActionsMenu } from "./ActionsMenu";
import { ReactivateCustomerButton } from "./ReactivateCustomerButton";

type CustomerActionsMenuProps = {
  customerId: string;
  customerName: string;
  status: "active" | "pending" | "deactivated";
  deactivateAction: ComponentProps<typeof DeactivateCustomerButton>["action"];
  reactivateAction: ComponentProps<typeof ReactivateCustomerButton>["action"];
  resendAction: ComponentProps<typeof ResendVerificationEmailButton>["action"];
};

export function CustomerActionsMenu({ customerId, customerName, status, deactivateAction, reactivateAction, resendAction }: CustomerActionsMenuProps) {
  const sharedProps = { customerId, customerName, asMenuItem: true };

  return (
    <ActionsMenu label="Customer actions" header={
      <p className="break-words text-sm font-semibold text-foreground">{customerName}</p>
    }>
      <div role="group" className="p-1.5">
        <Link role="menuitem" tabIndex={-1} href={`/customers/${customerId}/edit`} className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
          View
        </Link>
      </div>
      <div role="group" className="border-t border-border p-1.5">
        {status === "active" && <DeactivateCustomerButton {...sharedProps} action={deactivateAction} />}
        {status === "pending" && <ResendVerificationEmailButton {...sharedProps} action={resendAction} />}
        {status === "deactivated" && <ReactivateCustomerButton {...sharedProps} action={reactivateAction} />}
      </div>
    </ActionsMenu>
  );
}
