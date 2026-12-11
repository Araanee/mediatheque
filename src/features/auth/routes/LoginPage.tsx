import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { HttpError } from "@/shared/api/http.ts";
import { Button } from "@/shared/ui/button.tsx";
import { Field, inputClass } from "@/shared/ui/Field.tsx";
import { Panel } from "@/shared/ui/Panel.tsx";
import { login } from "../api.ts";
import { useAuthStore } from "../store.ts";

type LoginState = { error: string | null; email: string };

/** redirect vient de l'URL : on n'accepte qu'un chemin interne ("/x", jamais "//x" ni "https://…"). */
function safeRedirect(value: string | null): string {
  return value !== null && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/catalogue";
}

// useFormStatus lit le <form> parent : il doit vivre dans un composant enfant.
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Connexion…" : "Se connecter"}
    </Button>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const storeLogin = useAuthStore((state) => state.login);
  const redirect = safeRedirect(params.get("redirect"));

  const [state, formAction] = useActionState(
    async (_previous: LoginState, formData: FormData): Promise<LoginState> => {
      const email = String(formData.get("email") ?? "");
      const password = String(formData.get("password") ?? "");
      try {
        storeLogin(await login(email, password));
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) {
          return { error: "Email ou mot de passe incorrect.", email };
        }
        return { error: "Connexion impossible, réessayez.", email };
      }
      await navigate(redirect, { replace: true });
      return { error: null, email };
    },
    { error: null, email: "" },
  );

  return (
    <Panel title="Connexion">
      <form action={formAction} className="grid max-w-sm gap-4">
        <Field label="E-mail">
          {(control) => (
            <input
              {...control}
              name="email"
              type="email"
              autoComplete="username"
              required
              className={inputClass}
              defaultValue={state.email}
            />
          )}
        </Field>
        <Field label="Mot de passe" error={state.error ?? undefined}>
          {(control) => (
            <input
              {...control}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className={inputClass}
            />
          )}
        </Field>
        <SubmitButton />
      </form>
    </Panel>
  );
}
