
import Navbar from '@/components/Navbar';
import { getMessages, getTranslations } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { CartProvider } from '@/context/CartContext';
import { Toaster } from '@/components/ui/toaster';

export default async function LocaleLayout({
  children,
  params: { locale }
}: Readonly<{
  children: React.ReactNode;
  params: { locale: string };
}>) {
  const t = await getTranslations('Footer');
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <CartProvider>
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </main>
          <footer className="bg-card border-t mt-12 py-6">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground text-sm">
              <p>{t('copyright', { year: new Date().getFullYear() })}</p>
            </div>
          </footer>
        </div>
        <Toaster />
      </CartProvider>
    </NextIntlClientProvider>
  );
}
