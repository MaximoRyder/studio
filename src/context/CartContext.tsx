"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { Product, CartItemType } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";

interface CartContextType {
  cartItems: CartItemType[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItemType[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedCart = localStorage.getItem('eStoreFrontCart');
      if (storedCart) {
        setCartItems(JSON.parse(storedCart));
      }
    } catch (error) {
      console.error("Failed to parse cart from localStorage", error);
      localStorage.removeItem('eStoreFrontCart');
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('eStoreFrontCart', JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart to localStorage", error);
    }
  }, [cartItems]);

  const addToCart = useCallback((product: Product, quantity: number) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stock) {
          toast({
            title: "Stock insuficiente",
            description: `No puedes agregar más de ${product.stock} unidades de este producto.`,
            variant: "destructive",
          });
          return prevItems;
        }
        return prevItems.map(item =>
          item.id === product.id ? { ...item, quantity: newQuantity } : item
        );
      } else {
        if (quantity > product.stock) {
           toast({
            title: "Stock insuficiente",
            description: `No puedes agregar más de ${product.stock} unidades de este producto.`,
            variant: "destructive",
          });
          return prevItems;
        }
        return [...prevItems, { id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, stock: product.stock, quantity }];
      }
    });
    toast({
      title: "Producto añadido",
      description: `${product.name} ha sido añadido al carrito.`,
    });
  }, [toast]);

  const removeFromCart = useCallback((productId: string) => {
    const itemToRemove = cartItems.find(item => item.id === productId);
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
     toast({
      title: "Producto eliminado",
      description: `El producto "${itemToRemove?.name}" ha sido eliminado del carrito.`,
      variant: 'destructive'
    });
  }, [cartItems, toast]);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCartItems(prevItems => {
        const itemToUpdate = prevItems.find(item => item.id === productId);
        if (!itemToUpdate) return prevItems;

        if (quantity <= 0) {
            // This case is now handled by confirmation dialogs in components
            return prevItems;
        }
        if(quantity > itemToUpdate.stock) {
            toast({
                title: "Stock insuficiente",
                description: `Solo hay ${itemToUpdate.stock} unidades disponibles.`,
                variant: "destructive"
            });
            return prevItems.map(item => item.id === productId ? {...item, quantity: itemToUpdate.stock} : item);
        }
        return prevItems.map(item =>
            item.id === productId ? { ...item, quantity } : item
        );
    });
  }, [toast]);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = useMemo(() => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  }, [cartItems]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cartItems]);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    cartTotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
