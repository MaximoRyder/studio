import { getProductsByCategory, getCategories } from '@/lib/data';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import { notFound } from 'next/navigation';
import { getMessagesForLocale, type Locale } from '@/lib/messages';

export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await getCategories();
  // We need to generate params for each locale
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
  const messages = getMessagesForLocale(params.locale as Locale);
  
  if (!allCategories.includes(params.id)) {
      notFound();
  }
  
  const categoryName = params.id.charAt(0).toUpperCase() + params.id.slice(1);

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">{messages.Category.title.replace('{categoryName}', categoryName)}</h1>
      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">{messages.Category.noProducts}</h2>
          <p className="mt-2 text-muted-foreground">{messages.Category.noProductsDescription}</p>
        </div>
      )}
    </div>
  );
}
