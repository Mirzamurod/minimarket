"use client";

import { useState, type ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";

export function Providers({ children }: { children: ReactNode }) {
  // QueryClient'ni state'da yaratamiz — har renderda yangisi tug'ilib,
  // cache'ni yo'qotib yubormasligi uchun.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        {/* `class` atributi — HeroUI dark variantiga aynan `.dark` klassi kerak.
            Boshlang'ich holat tizim sozlamasidan olinadi, keyin foydalanuvchi
            tanlovi localStorage'da saqlanadi. */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}
