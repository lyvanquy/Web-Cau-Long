import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  useMergeCartMutation,
  useAddToCartMutation,
  useGetCartQuery,
} from '@/services/cartApi';
import { setServerCart } from '@/features/cart/cartSlice';
import { addNotification } from '@/features/ui/uiSlice';
import { clearJustLoggedIn } from '@/features/auth/authSlice';
import { RootState } from '@/store';

export const useCartMerge = (
  isAuthenticated: boolean,
  justLoggedIn: boolean
) => {
  const dispatch = useDispatch();
  const [mergeCart] = useMergeCartMutation();
  const [addToCart] = useAddToCartMutation();
  
  // Prevent multiple cart merge operations
  const isMergingRef = useRef(false);

  // Get cart items from Redux store
  const { items } = useSelector((state: RootState) => state.cart);

  // Get current server cart - don't skip when authenticated and just logged in
  const { data: serverCart, refetch } = useGetCartQuery(undefined, {
    skip: !isAuthenticated,
    refetchOnMountOrArgChange: true,
  });

  useEffect(() => {
    const performCartMerge = async () => {
      console.log('🛒 useCartMerge triggered:', { isAuthenticated, justLoggedIn });
      
      if (isAuthenticated && justLoggedIn) {
        // Check if merge is already in progress
        if (isMergingRef.current) {
          console.log('🛒 Cart merge already in progress, skipping...');
          return;
        }
        
        isMergingRef.current = true;
        console.log('🛒 Starting cart merge process...');
        try {

          // Check if there are items in localStorage
          const localItems = JSON.parse(
            localStorage.getItem('cartItems') || '[]'
          );
          console.log('🛒 Found local items:', localItems.length, localItems);
          
          // Also check for Buy Now item in sessionStorage
          const buyNowItemStr = sessionStorage.getItem('buyNowItem');
          let buyNowItem = null;
          if (buyNowItemStr) {
            try {
              buyNowItem = JSON.parse(buyNowItemStr);
              // Clear buyNowItem from sessionStorage to prevent duplicate processing
              sessionStorage.removeItem('buyNowItem');
            } catch (error) {
              console.warn('Failed to parse buyNowItem from sessionStorage:', error);
            }
          }
          
          // If Buy Now item exists, add it to localStorage items but avoid duplicates
          let allLocalItems = [...localItems];
          if (buyNowItem) {
            // Check if Buy Now item already exists in localStorage
            const existingIndex = localItems.findIndex(item => 
              item.productId === buyNowItem.productId && 
              item.variantId === buyNowItem.variantId
            );
            
            if (existingIndex >= 0) {
              // If exists, update quantity instead of adding duplicate
              allLocalItems[existingIndex].quantity += buyNowItem.quantity;
            } else {
              // If not exists, add Buy Now item to the list
              allLocalItems.push(buyNowItem);
            }
          }
          

          if (allLocalItems.length > 0) {

            // First, get the current server cart
            await refetch();

            // Add each local item to the server cart one by one

            // Keep track of added items for notification
            let addedItemsCount = 0;

            // Add items one by one to preserve existing cart items
            for (const item of allLocalItems) {
              
              const requestPayload = {
                productId: item.productId,
                variantId: item.variantId,
                quantity: item.quantity,
              };
              
              
              try {
                await addToCart(requestPayload).unwrap();

                addedItemsCount += item.quantity;
              } catch (itemError) {
                console.error('🚨 Failed to add item to cart:', itemError, requestPayload);
              }
            }

            // Get the final updated cart
            try {
              const result = await refetch();
              console.log('🛒 Cart refetch result:', result);
              if (result && result.data) {
                // Update Redux store with the final cart
                console.log('🛒 Setting Redux cart from refetch:', result.data);
                dispatch(setServerCart(result.data));
              } else if (serverCart) {
                // Fallback to current serverCart if refetch doesn't return new data
                console.log('🛒 Setting Redux cart from fallback:', serverCart);
                dispatch(setServerCart(serverCart));
              }
            } catch (refetchError) {
              console.error('🚨 Cart refetch failed:', refetchError);
              // Still try to use the current serverCart if available
              if (serverCart) {
                console.log('🛒 Setting Redux cart from refetchError fallback:', serverCart);
                dispatch(setServerCart(serverCart));
              }
            }

            // Show notification about merged items
            if (addedItemsCount > 0) {
              dispatch(
                addNotification({
                  message: `Đã thêm ${addedItemsCount} sản phẩm vào giỏ hàng của bạn`,
                  type: 'success',
                  duration: 3000,
                })
              );
            }
          } else {
            // If no local items, just merge any session cart on the server
            const mergedCart = await mergeCart().unwrap();

            // Update Redux store with merged cart
            dispatch(setServerCart(mergedCart));


            // Show notification if items were merged
            if (mergedCart.totalItems > 0) {
              dispatch(
                addNotification({
                  message: `Đã gộp ${mergedCart.totalItems} sản phẩm vào giỏ hàng của bạn`,
                  type: 'success',
                  duration: 3000,
                })
              );
            }
          }

          // Clear localStorage to prevent duplicate items
          console.log('🛒 Clearing localStorage cartItems after successful merge');
          localStorage.removeItem('cartItems');

          // Reset justLoggedIn flag to prevent re-merging on reload
          dispatch(clearJustLoggedIn());
        } catch (error: any) {
          console.error('🚨 useCartMerge failed:', error);

          // Reset justLoggedIn even if merge fails to prevent retry loops
          dispatch(clearJustLoggedIn());

          // Show error to user
          dispatch(
            addNotification({
              message: 'Không thể gộp giỏ hàng. Vui lòng thử lại sau.',
              type: 'error',
              duration: 3000,
            })
          );
        } finally {
          // Reset merge flag regardless of success or failure
          isMergingRef.current = false;
        }
      }
    };

    performCartMerge();
  }, [
    isAuthenticated,
    justLoggedIn,
    mergeCart,
    addToCart,
    refetch,
    dispatch,
    items,
  ]);
};
