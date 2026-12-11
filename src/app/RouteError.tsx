import { Link, isRouteErrorResponse, useRouteError } from "react-router";
import { ErrorView } from "@/shared/ui/ErrorView.tsx";
import { Panel } from "@/shared/ui/Panel.tsx";

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <Panel title="Page introuvable">
        <p>{String(error.data)}</p>
        <Link to="/catalogue" className="w-fit underline underline-offset-4">
          Retour au catalogue
        </Link>
      </Panel>
    );
  }
  return (
    <ErrorView message={error instanceof Error ? error.message : "Une erreur est survenue."} />
  );
}
