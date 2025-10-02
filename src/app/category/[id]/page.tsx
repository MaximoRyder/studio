
      
import { getProductsByCategory, getCategories } from '@/lib/data';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { notFound } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { getTranslator } from 'next-intl/server';

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map(category => ({ id: category }));
}

export default async function CategoryPage({ params }: { params: { id: string } }) {
  const products: Product[] = await getProductsByCategory(params.id);
  const allCategories = await getCategories();
  const t = await getTranslator(params.locale, 'Category');
  
  if (!allCategories.includes(params.id)) {
      notFound();
  }
  
  const categoryName = params.id.charAt(0).toUpperCase() + params.id.slice(1);

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">{t('title', { categoryName })}</h1>
      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">{t('noProducts')}</h2>
          <p className="mt-2 text-muted-foreground">{t('noProductsDescription')}</p>
        </div>
      )}
    </div>
  );
}

    