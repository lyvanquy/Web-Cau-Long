import { useMemo } from 'react';
import { CartItem } from '@/types/cart.types';

interface BuyNowItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  attributes?: Record<string, string>;
  warrantyPackageIds?: string[];
  warrantyPackages?: Array<{
    id: string;
    name: string;
    price: number;
    durationMonths: number;
  }>;
}

/**
 * Hook to handle Buy Now items filtering and display logic
 * @param allItems - All items from Redux cart store
 * @param isBuyNow - Whether current checkout is Buy Now flow
 * @returns Filtered items for display
 */
export const useBuyNowItems = (allItems: CartItem[], isBuyNow: boolean): CartItem[] => {
  return useMemo(() => {
    // If not Buy Now flow, return all items (regular checkout)
    if (!isBuyNow) {
      return allItems;
    }

    // For Buy Now flow, try to get the specific item from sessionStorage
    try {
      const buyNowItemStr = sessionStorage.getItem('buyNowItem');
      
      if (!buyNowItemStr) {
        console.warn('Buy Now flow detected but no buyNowItem in sessionStorage');
        // Fallback: return the most recently added item
        return allItems.slice(-1);
      }

      const buyNowItem: BuyNowItem = JSON.parse(buyNowItemStr);
      
      // Filter items to show only the Buy Now item
      const matchingItems = allItems.filter(item => {
        const productMatch = item.productId === buyNowItem.productId;
        const variantMatch = item.variantId === buyNowItem.variantId;
        
        return productMatch && variantMatch;
      });

      if (matchingItems.length === 0) {
        console.warn('No matching items found for Buy Now item:', buyNowItem);
        console.warn('🔍 AllItems for comparison:', allItems);
        console.warn('🔍 buyNowItem.productId:', buyNowItem.productId);
        console.warn('🔍 buyNowItem.variantId:', buyNowItem.variantId);
        allItems.forEach((item, index) => {
          console.warn(`🔍 Item ${index}:`, {
            productId: item.productId,
            variantId: item.variantId,
            productMatch: item.productId === buyNowItem.productId,
            variantMatch: item.variantId === buyNowItem.variantId
          });
        });
        // Fallback: return the most recent item
        return allItems.slice(-1);
      }

      // Return only the most recent matching item (in case of duplicates)
      return matchingItems.slice(-1);
      
    } catch (error) {
      console.error('Error parsing buyNowItem from sessionStorage:', error);
      // Fallback: return the most recent item
      return allItems.slice(-1);
    }
  }, [allItems, isBuyNow]);
};

/**
 * Calculate subtotal for filtered items
 * @param items - Filtered items to calculate subtotal for
 * @returns Subtotal amount
 */
export const useBuyNowSubtotal = (items: CartItem[]): number => {
  return useMemo(() => {
    return items.reduce((total, item) => {
      const itemTotal = item.price * item.quantity;
      const warrantyTotal = item.warrantyPackages?.reduce(
        (sum, warranty) => sum + (warranty.price * item.quantity), 
        0
      ) || 0;
      
      return total + itemTotal + warrantyTotal;
    }, 0);
  }, [items]);
};