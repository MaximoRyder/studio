import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';

// Note that this file is supposed to be empty.
// The root layout is now in `src/app/[locale]/layout.tsx`.
// Please don't delete this file as it's a Next.js convention.

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return children;
}
