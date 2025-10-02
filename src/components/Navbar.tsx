"use client";

import { ShoppingCart, Package2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { Link } from '@/navigation';
import LanguageSwitcher from './LanguageSwitcher';
import { useUser } from '@/firebase';
import UserMenu from './UserMenu';

const categories = [
  { name: 'electronics', id: 'electronics' },
  { name: 'accessories', id: 'accessories' },
  { name: 'books', id: 'books' },
];

export default function Navbar() {
  const { cartCount } = useCart();
  const { user, isUserLoading } = useUser();
  const pathname = usePathname();
  const [isClient, setIsClient] = useState(false);
  const [animateCart, setAnimateCart] = useState('');
  const t = useTranslations('Navbar');

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (cartCount > 0) {
      setAnimateCart('animate-bounce');
      const timer = setTimeout(() => setAnimateCart(''), 500);
      return () => clearTimeout(timer);
    }
  }, [cartCount]);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Package2 className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">eStoreFront</span>
          </Link>
          <nav className="hidden md:flex gap-4">
            {categories.map((category) => {
              const categoryPath = `/category/${category.id}`;
              const isActive = pathname === categoryPath;
              return (
                <Link
                  key={category.id}
                  href={{
                    pathname: '/category/[id]',
                    params: { id: category.id }
                  }}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {t(category.name)}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button variant="ghost" size="icon" asChild>
            <Link href="/cart">
              <div className="relative">
                <ShoppingCart className="h-6 w-6" />
                {isClient && cartCount > 0 && (
                  <span className={`absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground ${animateCart}`}>
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="sr-only">{t('shoppingCart')}</span>
            </Link>
          </Button>
          {isClient && !isUserLoading && (
            user ? <UserMenu /> : <Button asChild><Link href="/login">{t('login')}</Link></Button>
          )}
        </div>
      </div>
    </header>
  );
}
