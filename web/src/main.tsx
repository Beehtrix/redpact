import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createHttpClient, type Client } from "./api/client";
import { usesRuntime } from "./api/mode";
import { ClientProvider } from "./api/provider";
import { Reviews } from "./Workspace";
import "./index.css";

async function pickClient(): Promise<Client> {
  if (usesRuntime(import.meta.env)) {
    return createHttpClient();
  }
  const { createMockClient } = await import("./mock/client");
  return createMockClient();
}

pickClient().then((client) => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ClientProvider client={client}>
        <Reviews />
      </ClientProvider>
    </StrictMode>,
  );
});
