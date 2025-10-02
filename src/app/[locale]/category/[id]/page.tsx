
import { getProductsByCategory, getCategories } from '@/lib/data';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { notFound } from 'next/navigation';
import type { Locale } from '@/lib/messages';
import { useI18n } from '@/context/I18nContext';

export const revalidate = 3600;

export async function generateStaticParams({ params: { locale } }: { params: { locale: string } }) {
  const categories = await getCategories();
  const locales = ['en', 'es', 'pt'];
  const params: { locale: string; id: string }[] = [];
  locales.forEach(locale => {
    categories.forEach(category => {
      params.push({ locale, id: category });
    });
  });
  return params;
}

export default async function CategoryPage({ params }: { params: { id: string, locale: string } }) {
  const products: Product[] = await getProductsByCategory(params.id, params.locale as Locale);
  const allCategories = await getCategories();
  
  if (!allCategories.includes(params.id)) {
      notFound();
  }
  
  const categoryName = products.length > 0 ? products[0].category : params.id.charAt(0).toUpperCase() + params.id.slice(1);

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">Category: {categoryName}</h1>
      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">No Products</h2>
          <p className="mt-2 text-muted-foreground">There are currently no products in this category.</p>
        </div>
      )}
    </div>
  );
}
