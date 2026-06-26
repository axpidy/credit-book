// Route group layout - passthrough only
// Sidebar and shell are handled by AppShell in root layout
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
