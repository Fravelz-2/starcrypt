"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MARKETPLACE_SCOPE_NOTE,
  MARKETPLACE_SCOPE_TITLE,
} from "@/content/marketplace-scope";

export function MarketplaceScopeDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="secondary" size="lg">
          {MARKETPLACE_SCOPE_TITLE}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{MARKETPLACE_SCOPE_TITLE}</DialogTitle>
          <DialogDescription className="text-base leading-relaxed">
            {MARKETPLACE_SCOPE_NOTE}
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
