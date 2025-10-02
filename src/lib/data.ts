import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const productsData: Omit<Product, 'imageUrl' | 'imageHint'>[] = [
  {
    id: 'laptop-pro-x',
    name: 'Laptop Pro X',
    category: 'electronica',
    price: 1200,
    stock: 15,
    description: 'Potente laptop para profesionales con procesador de última generación y pantalla retina.',
  },
  {
    id: 'smartphone-z',
    name: 'Smartphone Z',
    category: 'electronica',
    price: 850,
    stock: 25,
    description: 'El último smartphone con cámara de 108MP y pantalla OLED de 6.7 pulgadas.',
  },
  {
    id: 'wireless-mouse',
    name: 'Ratón Inalámbrico',
    category: 'accesorios',
    price: 49.99,
    stock: 50,
    description: 'Ratón ergonómico inalámbrico con batería de larga duración y alta precisión.',
  },
  {
    id: 'mechanical-keyboard',
    name: 'Teclado Mecánico RGB',
    category: 'accesorios',
    price: 129.99,
    stock: 30,
    description: 'Teclado mecánico para gaming con retroiluminación RGB personalizable y switches Cherry MX.',
  },
  {
    id: 'react-handbook',
    name: 'Manual de React',
    category: 'libros',
    price: 35.50,
    stock: 100,
    description: 'Una guía completa para aprender React desde cero hasta conceptos avanzados.',
  },
  {
    id: 'clean-code',
    name: 'Código Limpio',
    category: 'libros',
    price: 45.00,
    stock: 80,
    description: 'El libro clásico de Robert C. Martin sobre cómo escribir código de software mantenible y legible.',
  }
];

const products: Product[] = productsData.map(p => {
    const imageData = PlaceHolderImages.find(img => img.id === p.id);
    return {
        ...p,
        imageUrl: imageData?.imageUrl || 'https://picsum.photos/seed/default/600/400',
        imageHint: imageData?.imageHint || 'product image',
    }
});


// Simulate Firestore API
export const getProducts = async (): Promise<Product[]> => {
  return new Promise(resolve => setTimeout(() => resolve(products), 200));
};

export const getProductById = async (id: string): Promise<Product | undefined> => {
  return new Promise(resolve =>
    setTimeout(() => resolve(products.find(p => p.id === id)), 200)
  );
};

export const getProductsByCategory = async (category: string): Promise<Product[]> => {
  return new Promise(resolve =>
    setTimeout(() => resolve(products.filter(p => p.category === category)), 200)
  );
};

export const getCategories = async (): Promise<string[]> => {
    const categories = [...new Set(products.map(p => p.category))];
    return new Promise(resolve => setTimeout(() => resolve(categories), 100));
}
