import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { UserMenu, useAuthStore } from "@/features/auth";
import { LoanCount } from "@/features/loans";
import { ThemeToggle } from "@/features/theme";
import { cn } from "@/shared/lib/utils.ts";
import { Spinner } from "@/shared/ui/Spinner.tsx";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn("underline-offset-4 hover:underline", isActive && "font-semibold underline");

export function RootLayout() {
  const user = useAuthStore((state) => state.user);
  const navigation = useNavigation();

  return (
    <>
      <div className={cn("h-0.5 bg-primary", navigation.state !== "loading" && "invisible")} />
      <header className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 p-4">
        <Link to="/" className="text-lg font-bold">
          Médiathèque
        </Link>
        <nav className="flex items-center gap-4">
          <NavLink to="/catalogue" className={linkClass}>
            Catalogue
          </NavLink>
          {user && (
            <NavLink to="/emprunts" className={linkClass}>
              Mes emprunts
              <LoanCount />
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={linkClass}>
              Administration
            </NavLink>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
