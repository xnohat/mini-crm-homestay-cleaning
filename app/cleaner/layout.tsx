export const metadata = {
  title: "Cleaner — Mini CRM",
  manifest: "/manifest.webmanifest",
  themeColor: "#db2777",
};

export default function CleanerRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-pink-50">{children}</div>;
}
