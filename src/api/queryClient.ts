import { QueryClient } from '@tanstack/react-query';

/**
 * Firestore okuması kota harcar: veri 1 dk taze sayılır (aynı liste tekrar açılınca yeniden okunmaz),
 * 10 dk kullanılmazsa bellekten atılır. Yenileme çekerek yenileme ya da işlem sonrası geçersiz kılma ile olur.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      retry: 1,
    },
  },
});
