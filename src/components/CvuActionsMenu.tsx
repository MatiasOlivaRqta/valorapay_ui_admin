"use client";

import type { ComponentProps } from "react";
import { CloseCvuButton } from "./CloseCvuButton";
import { ChangeAliasButton } from "./ChangeAliasButton";
import { DeactivateCvuButton } from "./DeactivateCvuButton";
import { ActionsMenu } from "./ActionsMenu";
import { ReactivateCvuButton } from "./ReactivateCvuButton";

type CvuActionsMenuProps = {
  customerId: string;
  cvuId: string;
  cvuNumber: string;
  currentAlias: string | null;
  active: boolean;
  aliasAction: ComponentProps<typeof ChangeAliasButton>["action"];
  deactivateAction: ComponentProps<typeof DeactivateCvuButton>["action"];
  reactivateAction: ComponentProps<typeof ReactivateCvuButton>["action"];
  closeAction?: ComponentProps<typeof CloseCvuButton>["action"];
};

export function CvuActionsMenu({ customerId, cvuId, cvuNumber, currentAlias, active, aliasAction, deactivateAction, reactivateAction, closeAction }: CvuActionsMenuProps) {
  const sharedProps = { customerId, cvuId, cvuNumber, asMenuItem: true };

  return (
    <ActionsMenu label="CVU actions" header={
      <>
        <p className="break-words text-sm font-semibold text-foreground">{currentAlias || "No alias"}</p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{cvuNumber}</p>
      </>
    }>
      <div role="group" className="p-1.5">
        <ChangeAliasButton {...sharedProps} currentAlias={currentAlias} action={aliasAction} />
      </div>
      <div role="group" className="border-t border-border p-1.5">
        {active ? <DeactivateCvuButton {...sharedProps} action={deactivateAction} /> : <ReactivateCvuButton {...sharedProps} action={reactivateAction} />}
      </div>
      {closeAction && <div role="group" className="border-t border-destructive/25 p-1.5"><CloseCvuButton {...sharedProps} action={closeAction} /></div>}
    </ActionsMenu>
  );
}
