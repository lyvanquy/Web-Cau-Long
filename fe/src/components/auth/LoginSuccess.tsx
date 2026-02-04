import React, { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { useNotifications } from '@/hooks/useNotifications';
import { useTranslation } from 'react-i18next';
import { clearJustLoggedIn } from '@/features/auth/authSlice';

const LoginSuccess: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user, isAuthenticated, justLoggedIn } = useSelector(
    (state: RootState) => state.auth
  );
  const { showNotification } = useNotifications();
  
  // Prevent duplicate notifications
  const hasShownNotificationRef = useRef(false);

  useEffect(() => {
    if (isAuthenticated && user && justLoggedIn && !hasShownNotificationRef.current) {
      hasShownNotificationRef.current = true;
      
      const userName =
        user.firstName && user.lastName
          ? `${user.firstName} ${user.lastName}`
          : user.name || user.email;

      showNotification({
        type: 'success',
        title: t('auth.welcome.title'),
        message: t('auth.welcome.message', { name: userName }),
        duration: 5000,
      });

      // Clear the justLoggedIn flag after showing notification
      // Delay clearing to allow useCartMerge to process AND CheckoutPage to avoid redirect
      setTimeout(() => {
        dispatch(clearJustLoggedIn());
        // Reset the flag when justLoggedIn is cleared for next login
        hasShownNotificationRef.current = false;
      }, 2000); // Give more time for cart merge and checkout page loading
    }
  }, [isAuthenticated, user, justLoggedIn, showNotification, t, dispatch]);

  return null;
};

export default LoginSuccess;
