"use client";

import type { ReactNode, RefObject } from "react";
import { X } from "lucide-react";
import { Dialog } from "@base-ui/react/dialog";

type AuthDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthDialog({
  open,
  onOpenChange,
  returnFocusRef,
  title,
  description,
  children,
}: AuthDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange} modal>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-transparent backdrop-blur-sm transition-opacity duration-200 data-[open]:opacity-100 data-[closed]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
          <Dialog.Popup
            initialFocus={() => document.querySelector<HTMLElement>('[name="name"]')}
            finalFocus={returnFocusRef}
            aria-labelledby="auth-dialog-title"
            aria-describedby="auth-dialog-description"
            className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-[480px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl transition-[opacity,transform] duration-200 data-[open]:scale-100 data-[closed]:scale-95 data-[open]:opacity-100 data-[closed]:opacity-0 motion-reduce:transition-none"
          >
            <header className="shrink-0 border-b border-border px-5 py-4 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Dialog.Title id="auth-dialog-title" className="text-xl font-semibold tracking-tight">
                    {title}
                  </Dialog.Title>
                  <Dialog.Description id="auth-dialog-description" className="mt-1 text-sm text-muted-foreground">
                    {description}
                  </Dialog.Description>
                </div>
                <Dialog.Close
                  aria-label="Fechar cadastro"
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <X aria-hidden="true" className="size-5" />
                </Dialog.Close>
              </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
              {children}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
