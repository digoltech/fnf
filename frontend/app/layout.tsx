import "@xyflow/react/dist/style.css";
import "./globals.css";
export const metadata = {
  title: "fnF · Workflow studio",
  description: "Build and test branching workflows",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
