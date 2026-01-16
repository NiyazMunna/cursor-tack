'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/auth/auth-store';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const initialize = useAuthStore((state: { initialize: () => void }) => state.initialize);

    useEffect(() => {
        initialize();
    }, [initialize]);

    return <>{children}</>;
}
