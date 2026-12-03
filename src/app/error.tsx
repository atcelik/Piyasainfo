"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Container className="py-24 text-center">
      <h1 className="text-2xl font-bold">Bir şeyler ters gitti</h1>
      <p className="mt-2 text-muted">Sayfa yüklenirken bir hata oluştu. Lütfen tekrar deneyin.</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg">
        Tekrar dene
      </button>
    </Container>
  );
}
