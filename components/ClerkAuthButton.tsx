"use client";

import { useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import type { ComponentProps } from "react";

type ClerkAuthButtonProps = Pick<
  ComponentProps<typeof Button>,
  "children" | "className" | "size" | "variant"
> & {
  action: "sign-in" | "sign-up";
};

export function ClerkAuthButton({
  action,
  children,
  ...buttonProps
}: ClerkAuthButtonProps) {
  const { openSignIn, openSignUp } = useClerk();

  return (
    <Button
      {...buttonProps}
      type="button"
      onClick={action === "sign-in" ? () => openSignIn() : () => openSignUp()}
    >
      {children}
    </Button>
  );
}
