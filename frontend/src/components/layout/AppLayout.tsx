import { type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Toaster } from "react-hot-toast";

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Toaster
        position="top-right"
        toastOptions={{
          className: "glass-card !bg-background !text-foreground !border !border-border",
          duration: 3000,
        }}
      />
      <main className="ml-64 p-8 transition-all duration-300">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
