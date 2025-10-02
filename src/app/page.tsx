
      
import { getProducts } from '@/lib/data';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { useTranslations } from 'next-intl';
import { getTranslator } from 'next-intl/server';

export const revalidate = 3600; // Revalidate data at most once per hour

export default async function HomePage({params: {locale}}: {params: {locale: string}}) {
  const products: Product[] = await getProducts();
  const t = await getTranslator(locale, 'Home');

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">{t('allProducts')}</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

    