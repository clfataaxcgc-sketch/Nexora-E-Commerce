import { createContext, useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import {
  getCartRequest,
  addToCartRequest,
  updateCartItemRequest,
  removeCartItemRequest,
  applyCouponRequest,
  removeCouponRequest,
} from '../api/cartApi';

export const CartContext = createContext(null);

const emptyCart = { items: [], savedItems: [], summary: { subtotal: 0, couponDiscount: 0, shipping: 0, tax: 0, total: 0 } };

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [isLoading, setIsLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(emptyCart);
      return;
    }
    setIsLoading(true);
    try {
      const { data } = await getCartRequest();
      setCart(data.data);
    } catch {
      setCart(emptyCart);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(
    async (productId, quantity = 1) => {
      try {
        const { data } = await addToCartRequest({ productId, quantity });
        setCart(data.data);
        toast.success('Added to cart');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not add to cart');
      }
    },
    []
  );

  const updateItem = useCallback(async (productId, payload) => {
    try {
      const { data } = await updateCartItemRequest(productId, payload);
      setCart(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update cart');
    }
  }, []);

  const removeItem = useCallback(async (productId) => {
    try {
      const { data } = await removeCartItemRequest(productId);
      setCart(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove item');
    }
  }, []);

  const applyCoupon = useCallback(async (code) => {
    try {
      const { data } = await applyCouponRequest(code);
      setCart(data.data);
      toast.success('Coupon applied');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  }, []);

  const removeCoupon = useCallback(async () => {
    const { data } = await removeCouponRequest();
    setCart(data.data);
  }, []);

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  const value = {
    cart,
    isLoading,
    itemCount,
    addItem,
    updateItem,
    removeItem,
    applyCoupon,
    removeCoupon,
    refreshCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
