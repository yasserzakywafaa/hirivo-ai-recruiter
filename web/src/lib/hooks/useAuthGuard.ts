"use client";

import { useEffect, useState } from "react";

import { getSessionStorageAuthItems } from "@/src/lib/utils/sessionStorage";
import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";

interface UseAuthGuardOptions {
  delay?: number; // in milliseconds (default: 300)
  redirectTo?: string;
  shouldRedirect?: boolean;
  onAuthChecked?: (isAuthenticated: boolean) => void;
}

interface UseAuthGuardReturn {
  isAuthChecking: boolean;
  isAuthenticated: boolean;
  user: any;
  recheckAuth: () => void;
}

/**
 * Custom hook to handle authentication protection with proper timing
 *
 * Solves the timing issue where session storage might not be immediately
 * available after login, preventing false redirects to login page.
 *
 * @param options Configuration options for auth protection
 * @returns Auth state and utilities
 *
 * @example
 * ```tsx
 * // 1. Basic protected component (dashboard, profile, etc.)
 * const MyProtectedComponent = () => {
 *   const { isAuthChecking } = useAuthGuard();
 *
 *   if (isAuthChecking) return <LoadingSpinner />;
 *   return <ProtectedContent />;
 * };
 *
 * // 2. Custom redirect and timing
 * const AdminPanel = () => {
 *   const { isAuthChecking } = useAuthGuard({
 *     delay: 500,
 *     redirectTo: '/admin-login'
 *   });
 *
 *   return isAuthChecking ? <Loading /> : <AdminContent />;
 * };
 *
 * // 3. No redirect, just check auth state (for conditional rendering)
 * const Header = () => {
 *   const { isAuthenticated, user } = useAuthGuard({
 *     shouldRedirect: false
 *   });
 *
 *   return (
 *     <nav>
 *       {isAuthenticated ? (
 *         <UserMenu user={user} />
 *       ) : (
 *         <LoginButton />
 *       )}
 *     </nav>
 *   );
 * };
 *
 * // 4. With callback for analytics/logging
 * const ProtectedPage = () => {
 *   const { isAuthChecking } = useAuthGuard({
 *     onAuthChecked: (isAuth) => {
 *       analytics.track('auth_check', { authenticated: isAuth });
 *     }
 *   });
 *
 *   return <PageContent />;
 * };
 * ```
 */
export const useAuthGuard = (
  options: UseAuthGuardOptions = {}
): UseAuthGuardReturn => {
  const {
    delay = 1000, // Increased delay to ensure session storage is set
    redirectTo = routes.auth.login,
    shouldRedirect = true,
    onAuthChecked,
  } = options;

  const router = useRouter();
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null,
  });

  const checkAuth = () => {
    const { user: currentUser, isAuthenticated } = getSessionStorageAuthItems();

    setAuthState({ user: currentUser, isAuthenticated });

    if (!currentUser || !isAuthenticated) {
      if (shouldRedirect) {
        console.log("🔍 useAuthGuard redirecting to:", redirectTo);
        router.push(redirectTo);
      }
    }

    setIsAuthChecking(false);
    onAuthChecked?.(isAuthenticated);
  };

  const recheckAuth = () => {
    setIsAuthChecking(true);
    const timeoutId = setTimeout(checkAuth, delay);
    return () => clearTimeout(timeoutId);
  };

  useEffect(() => {
    // Check auth immediately first
    checkAuth();

    // Then set up a retry mechanism with delay
    const timeoutId = setTimeout(() => {
      // Only check again if we're still checking (auth might have failed)
      if (isAuthChecking) {
        checkAuth();
      }
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [router, delay, redirectTo, shouldRedirect]);

  return {
    isAuthChecking,
    isAuthenticated: authState.isAuthenticated,
    user: authState.user,
    recheckAuth,
  };
};
