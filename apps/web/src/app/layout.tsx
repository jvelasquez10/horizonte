import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Propiedad Horizontal",
  description: "Plataforma de administracion para conjuntos residenciales en Colombia",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
