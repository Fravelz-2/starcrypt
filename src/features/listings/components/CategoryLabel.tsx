import { CategoryIcon } from "@/features/listings/components/CategoryIcon";
import { cn } from "@/lib/cn";
import type { Category } from "@/types/marketplace";

type CategoryLabelProps = {
  category: Category;
  className?: string;
  iconClassName?: string;
};

export function CategoryLabel({
  category,
  className,
  iconClassName,
}: CategoryLabelProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <CategoryIcon icon={category.icon} className={iconClassName} />
      <span>{category.name}</span>
    </span>
  );
}
