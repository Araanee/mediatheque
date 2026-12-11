import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { UserSchema, type User } from "./api.ts";

type AuthState = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
};

const PersistedSchema = z.object({ user: UserSchema.nullable() });

export const useAuthStore = create<AuthState>()(
  persist<AuthState, [], [], Pick<AuthState, "user">>(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    {
      name: "mediatheque-auth",
      partialize: (state) => ({ user: state.user }),
      // Le localStorage est une donnée externe : on la valide, et on l'ignore si elle est invalide.
      merge: (persisted, current) => {
        const result = PersistedSchema.safeParse(persisted);
        return result.success ? { ...current, ...result.data } : current;
      },
    },
  ),
);

/** Pour les pages protégées : l'utilisateur est forcément connecté. */
export function useCurrentUser(): User {
  const user = useAuthStore((state) => state.user);
  if (!user) throw new Error("useCurrentUser appelé sans utilisateur connecté");
  return user;
}
