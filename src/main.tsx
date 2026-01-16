import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastProvider } from "@/components/ui/toast";

import { getQueryClient } from "@/lib/queryClient";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");
const queryClient = getQueryClient();

if (!rootElement) {
  throw new Error("Root element with id 'root' was not found.");
}

document.documentElement?.setAttribute("dir", "rtl");

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
);
