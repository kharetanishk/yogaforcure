"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LogOut, Plus, LayoutDashboard, ChevronRight } from "lucide-react";

const SECTIONS = [
  { href: "/admin/dashboard", label: "Blogs" },
  { href: "/admin/dashboard/countries", label: "Country pages" },
];

/** Breadcrumb trail for the current admin page, e.g. Dashboard › Country pages › Edit country page. */
function trail(pathname: string): { label: string; href?: string }[] {
  const segments = pathname.split("/").filter(Boolean).slice(2); // after /admin/dashboard
  const leaf = segments[segments.length - 1];
  if (segments[0] === "countries") {
    const crumbs: { label: string; href?: string }[] = [{ label: "Country pages", href: "/admin/dashboard/countries" }];
    if (leaf === "new") crumbs.push({ label: "Add country" });
    if (leaf === "edit") crumbs.push({ label: "Edit country page" });
    return crumbs;
  }
  if (leaf === "new") return [{ label: "New blog" }];
  if (leaf === "edit") return [{ label: "Edit blog" }];
  return [];
}

function AdminBreadcrumb() {
  const crumbs = trail(usePathname());
  return (
    <nav aria-label="Breadcrumb" className="mb-4 sm:mb-6">
      <ol className="flex items-center gap-1.5 text-sm text-[#5b6b5b]">
        <li>
          <Link href="/admin/dashboard" className="hover:text-[#2d5a2d] transition-colors">
            Dashboard
          </Link>
        </li>
        {crumbs.map((crumb, i) => (
          <li key={crumb.label} className="flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5" />
            {crumb.href && i < crumbs.length - 1 ? (
              <Link href={crumb.href} className="hover:text-[#2d5a2d] transition-colors">
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-medium text-[#1a3a1a]">
                {crumb.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function AdminDashboardShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inCountries = pathname.startsWith("/admin/dashboard/countries");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#f5f1eb]">
      <header className="bg-[#1a3a1a] text-[#faf8f5] sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <LayoutDashboard className="w-5 h-5 text-[#9caf88] shrink-0" />
            <span className="font-semibold text-sm sm:text-base">Admin</span>
            <span className="text-[#9caf88] text-xs sm:text-sm truncate">{email}</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={inCountries ? "/admin/dashboard/countries/new" : "/admin/dashboard/blogs/new"}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-[#2d5a2d] text-white text-sm font-medium hover:bg-[#9caf88] hover:text-[#1a3a1a] transition-colors"
            >
              <Plus className="w-4 h-4" />
              {inCountries ? "Add country" : "New blog"}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-[#9caf88]/40 text-sm hover:bg-[#2d5a2d] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="sr-only sm:not-sr-only sm:inline">Log out</span>
            </button>
          </div>
        </div>
        <nav aria-label="Admin sections" className="max-w-6xl mx-auto px-3 sm:px-6 flex gap-1">
          {SECTIONS.map((section) => {
            const active = section.href === "/admin/dashboard/countries" ? inCountries : !inCountries;
            return (
              <Link
                key={section.href}
                href={section.href}
                aria-current={active ? "page" : undefined}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
                  active ? "bg-[#f5f1eb] text-[#1a3a1a]" : "text-[#cfdcc4] hover:text-white hover:bg-[#2d5a2d]"
                }`}
              >
                {section.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
        <AdminBreadcrumb />
        {children}
      </main>
    </div>
  );
}
