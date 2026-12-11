import { useEffect } from "react";
import { Button } from "@/shared/ui/button.tsx";
import { useThemeStore } from "./store.ts";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggle = useThemeStore((state) => state.toggle);

  // Un vrai usage d'effet : on synchronise React avec un système externe (le DOM hors de React).
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <Button variant="ghost" size="sm" onClick={toggle}>
      {theme === "dark" ? "Thème clair" : "Thème sombre"}
    </Button>
  );
}
