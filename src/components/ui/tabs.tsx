import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as React from "react";

import { cn } from "@/lib/cn";
import { focusRingInset } from "@/lib/focus-ring";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "inline-flex h-10 w-fit items-center justify-center rounded-lg bg-sc-surface p-1 text-sc-text-muted",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-8 flex-1 cursor-pointer items-center justify-center rounded-md",
        "border border-transparent px-3 text-sm font-medium whitespace-nowrap",
        "text-sc-text-muted transition-[color,border-color,box-shadow]",
        "focus-visible:border-sc-yellow/70",
        focusRingInset,
        "data-[state=active]:bg-sc-bg data-[state=active]:text-sc-text",
        "data-[state=active]:shadow-sm data-[state=active]:hover:border-sc-border/50",
        "data-[state=inactive]:hover:border-sc-border data-[state=inactive]:hover:text-sc-text",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
