import Link from "next/link";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="num text-6xl font-extrabold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-bold">Sayfa bulunamadı</h1>
      <p className="mt-2 text-muted">Aradığınız sayfa taşınmış veya kaldırılmış olabilir.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg">Ana sayfa</Link>
        <Link href="/piyasalar" className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Piyasalar</Link>
      </div>
    </Container>
  );
}
