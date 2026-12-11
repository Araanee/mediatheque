import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App.tsx";
import { queryClient } from "./app/query-client.ts";
import { createAppRouter } from "./app/router.tsx";
import "./index.css";

const container = document.getElementById("root");
if (!container) throw new Error("Élément #root introuvable dans index.html");

createRoot(container).render(
  <StrictMode>
    <App
      queryClient={queryClient}
      router={createAppRouter(queryClient)}
      devtools={import.meta.env.DEV}
    />
  </StrictMode>,
);
