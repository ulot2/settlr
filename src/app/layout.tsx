import type { Metadata } from "next";
import AppLayout from "@/components/AppLayout";
import Providers from "@/components/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Settlr | Freelancer Payment Reconciliation",
  description: "Automated virtual account reconciliation powered by Nomba",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full bg-background-custom text-text-primary font-sans antialiased">
        <Providers>
          <AppLayout>{children}</AppLayout>
        </Providers>
      </body>
    </html>
  );
}
