import { cn } from "@/lib/cn";

const maxWidthClass = {
  "7xl": "max-w-7xl",
  "4xl": "max-w-4xl",
  "3xl": "max-w-3xl",
  "2xl": "max-w-2xl",
} as const;

type PageContainerProps = {
  children: React.ReactNode;
  className?: string;
  maxWidth?: keyof typeof maxWidthClass;
  /** Include vertical padding (py-8). Default true. */
  padded?: boolean;
};

export function PageContainer({
  children,
  className,
  maxWidth = "7xl",
  padded = true,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        maxWidthClass[maxWidth],
        padded && "py-8",
        className,
      )}
    >
      {children}
    </div>
  );
}
