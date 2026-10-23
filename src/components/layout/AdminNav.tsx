"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDownIcon, MenuIcon } from "lucide-react";

import {
  adminNavGroups,
  filterAdminNavGroups,
  isAdminNavActive,
  isAdminNavGroupActive,
  type AdminNavGroup,
  type AdminNavItem,
} from "@/features/admin/admin-nav";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function AdminNavLink({
  item,
  pathname,
  className,
}: {
  item: AdminNavItem;
  pathname: string;
  className?: string;
}) {
  const active = isAdminNavActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "text-sm transition-colors",
        active ? "font-medium text-sc-text" : "text-sc-text-muted hover:text-sc-text",
        className,
      )}
    >
      {item.label}
    </Link>
  );
}

function AdminNavGroupMenu({
  group,
  pathname,
}: {
  group: AdminNavGroup;
  pathname: string;
}) {
  const active = isAdminNavGroupActive(pathname, group);

  if (group.items.length === 1) {
    return <AdminNavLink item={group.items[0]} pathname={pathname} />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "gap-1 px-2 text-sm font-normal",
            active
              ? "text-sc-text hover:text-sc-text"
              : "text-sc-text-muted hover:text-sc-text",
          )}
        >
          {group.label}
          <ChevronDownIcon className="size-3.5 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        {group.items.map((item) => (
          <DropdownMenuItem key={item.href} asChild>
            <Link
              href={item.href}
              aria-current={isAdminNavActive(pathname, item.href) ? "page" : undefined}
              className={cn(
                isAdminNavActive(pathname, item.href) && "font-medium text-sc-text",
              )}
            >
              {item.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AdminNav() {
  const pathname = usePathname();
  const { hasPermission } = useAuth();
  const visibleGroups = filterAdminNavGroups(adminNavGroups, hasPermission);

  if (visibleGroups.length === 0) {
    return null;
  }

  return (
    <>
      {/* Nav breakpoint: md — hamburger below md */}
      <nav aria-label="Administración" className="hidden items-center gap-1 md:flex">
        {visibleGroups.map((group) => (
          <AdminNavGroupMenu key={group.id} group={group} pathname={pathname} />
        ))}
      </nav>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Menú de administración"
          >
            <MenuIcon className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52">
          {visibleGroups.map((group, index) => (
            <div key={group.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel className="text-xs text-sc-text-muted">
                {group.label}
              </DropdownMenuLabel>
              {group.items.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link
                    href={item.href}
                    aria-current={
                      isAdminNavActive(pathname, item.href) ? "page" : undefined
                    }
                    className={cn(
                      isAdminNavActive(pathname, item.href) &&
                        "font-medium text-sc-text",
                    )}
                  >
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
