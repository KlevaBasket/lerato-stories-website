// app/book/layout.tsx
// Static fallback metadata — the dynamic version below overrides it per book

export const metadata = {
  title: 'Lerato Stories — African Romance Books',
  description: 'Discover and read African romance stories on Lerato Stories.',
  openGraph: {
    title: 'Lerato Stories',
    description: 'Discover and read African romance stories.',
    siteName: 'Lerato Stories',
    type: 'website',
  },
};

export default function BookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
