import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { getTranslations } from 'next-intl/server';

const getProductData = async () => {
  const t = await getTranslations('Products');
  
  const productsData: Omit<Product, 'imageUrl' | 'imageHint' | 'description' | 'name'>[] = [
    { id: 'laptop-pro-x', category: 'electronica', price: 1200, stock: 15 },
    { id: 'smartphone-z', category: 'electronica', price: 850, stock: 25 },
    { id: 'wireless-mouse', category: 'accesorios', price: 49.99, stock: 50 },
    { id: 'mechanical-keyboard', category: 'accesorios', price: 129.99, stock: 30 },
    { id: 'react-handbook', category: 'libros', price: 35.50, stock: 100 },
    { id: 'clean-code', category: 'libros', price: 45.00, stock: 80 }
  ];

  return productsData.map(p => {
    const imageData = PlaceHolderImages.find(img => img.id === p.id);
    return {
        ...p,
        name: t(`${p.id}.name`),
        description: t(`${p.id}.description`),
        imageUrl: imageData?.imageUrl || 'https://picsum.photos/seed/default/600/400',
        imageHint: imageData?.imageHint || 'product image',
    }
  });
}

// Simulate Firestore API
export const getProducts = async (): Promise<Product[]> => {
  const products = await getProductData();
  return new Promise(resolve => setTimeout(() => resolve(products), 200));
};

export const getProductById = async (id: string): Promise<Product | undefined> => {
  const products = await getProductData();
  return new Promise(resolve =>
    setTimeout(() => resolve(products.find(p => p.id === id)), 200)
  );
};

export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  const products = await getProductData();
  return new Promise(resolve =>
    setTimeout(() => resolve(products.filter(p => p.category === category)), 200)
  );
};

export const getCategories = async (): Promise<string[]> => {
    const products = await getProductData();
    const categories = [...new Set(products.map(p => p.category))];
    return new Promise(resolve => setTimeout(() => resolve(categories), 100));
}
