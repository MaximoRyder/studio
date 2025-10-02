"use client";

import { useCart } from "@/context/CartContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import CartItem from "@/components/CartItem";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart } from "lucide-react";

export default function CartPage() {
  const { cartItems, cartTotal, clearCart } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
        <h2 className="mt-6 text-2xl font-bold">Tu carrito está vacío</h2>
        <p className="mt-2 text-muted-foreground">Parece que aún no has añadido nada a tu carrito.</p>
        <Button asChild className="mt-6">
          <Link href="/">Empezar a comprar</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-bold tracking-tight mb-6">Tu Carrito ({cartItems.length})</h1>
        <Card>
          <CardContent className="p-0 divide-y">
              {cartItems.map((item) => (
                  <CartItem key={item.id} item={item} />
              ))}
          </CardContent>
        </Card>
      </div>
      <div className="lg:sticky lg:top-24">
        <Card>
          <CardHeader>
            <CardTitle>Resumen del Pedido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between mt-2 text-muted-foreground">
              <span>Envío</span>
              <span className="text-primary">Gratis</span>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2 items-stretch">
            <Button size="lg" className="w-full">Finalizar Compra</Button>
            <Button size="lg" variant="outline" className="w-full" onClick={clearCart}>Vaciar Carrito</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
