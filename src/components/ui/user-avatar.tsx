import Image from "next/image";

import { cn } from "@/lib/cn";
import { UserAvatarFallbackIcon } from "@/components/ui/user-avatar-fallback-icon";

const sizeClasses = {
  sm: "size-6",
  md: "size-12",
  lg: "size-20",
  xl: "size-24",
} as const;

const iconSizeClasses = {
  sm: "size-4 text-sc-yellow-text",
  md: "size-6 text-sc-yellow-text",
  lg: "size-10 text-sc-text-muted",
  xl: "size-12 text-sc-text-muted",
} as const;

const imageSizes: Record<keyof typeof sizeClasses, string> = {
  sm: "24px",
  md: "48px",
  lg: "80px",
  xl: "96px",
};

type UserAvatarProps = {
  name: string;
  src?: string | null;
  size?: keyof typeof sizeClasses;
  className?: string;
  unoptimized?: boolean;
};

export function UserAvatar({
  name,
  src,
  size = "md",
  className,
  unoptimized,
}: UserAvatarProps) {
  const dimension = sizeClasses[size];

  if (!src) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-full",
          "border border-sc-border bg-sc-bg-elevated",
          dimension,
          className,
        )}
        aria-hidden
      >
        <UserAvatarFallbackIcon className={iconSizeClasses[size]} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full border border-sc-border bg-sc-bg",
        dimension,
        className,
      )}
    >
      <Image
        src={src}
        alt={size === "sm" ? "" : `Foto de perfil de ${name}`}
        fill
        sizes={imageSizes[size]}
        unoptimized={unoptimized ?? src.startsWith("data:")}
        className="object-cover"
      />
    </div>
  );
}
