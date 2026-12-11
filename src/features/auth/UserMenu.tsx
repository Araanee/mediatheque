import { Link } from "react-router";
import { Button } from "@/shared/ui/button.tsx";
import { useAuthStore } from "./store.ts";

export function UserMenu() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  if (!user) {
    return (
      <Link to="/login" className="underline underline-offset-4">
        Se connecter
      </Link>
    );
  }
  return (
    <span className="flex items-center gap-2">
      <span>{user.name}</span>
      <Button variant="ghost" size="sm" onClick={logout}>
        Se déconnecter
      </Button>
    </span>
  );
}
