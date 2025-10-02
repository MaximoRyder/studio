"use client";

import Image from 'next/image';
import Link from 'next/link';
import type { CartItemType } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();
  const { toast } = useToast();

  const handleQuantityChange = (amount: number) => {
    const newQuantity = item.quantity + amount;
    updateQuantity(item.id, newQuantity);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseInt(e.target.value, 10);
    if (isNaN(value)) {
        value = 1;
    }
    updateQuantity(item.id, value);
  }

  return (
    <div className="flex items-start sm:items-center p-4 gap-4">
      <div className="relative h-20 w-20 sm:h-24 sm:w-24 rounded-md overflow-hidden flex-shrink-0">
        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
      </div>
      <div className="flex-grow grid sm:grid-cols-3 gap-4 items-center">
        <div className="sm:col-span-1">
          <Link href={`/item/${item.id}`} className="font-medium hover:text-primary">{item.name}</Link>
          <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
        </div>
        
        <div className="flex items-center sm:col-span-1 sm:justify-center">
            <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(-1)}>
                    <Minus className="h-4 w-4" />
                </Button>
                <Input
                    type="number"
                    value={item.quantity}
                    onChange={handleInputChange}
                    className="h-8 w-12 text-center border-0 focus-visible:ring-0"
                    min="1"
                    max={item.stock}
                />
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleQuantityChange(1)}>
                    <Plus className="h-4 w-4" />
                </Button>
            </div>
        </div>

        <div className="flex items-center justify-between sm:col-span-1 sm:justify-end">
          <p className="font-medium sm:mr-4">{formatPrice(item.price * item.quantity)}</p>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => removeFromCart(item.id)}>
            <X className="h-4 w-4" />
            <span className="sr-only">Remove item</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
