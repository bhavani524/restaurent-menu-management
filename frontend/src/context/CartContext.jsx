import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api/endpoints';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = { items: [], subtotal: 0, tax: 0, delivery_fee: 0, total: 0, free_delivery_threshold: 500 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await cartApi.get();
      setCart(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (itemId, quantity = 1) => {
      const data = await cartApi.add(itemId, quantity);
      setCart(data);
      setIsOpen(true);
      return data;
    },
    []
  );

  const setQuantity = useCallback(async (itemId, quantity) => {
    const data = await cartApi.setQuantity(itemId, quantity);
    setCart(data);
    return data;
  }, []);

  const clear = useCallback(async () => {
    const data = await cartApi.clear();
    setCart(data);
  }, []);

  const itemCount = cart.items.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, loading, itemCount, isOpen, setIsOpen, addItem, setQuantity, clear, refresh }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
