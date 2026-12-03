import { Container } from "@/components/ui";

export default function Loading() {
  return (
    <Container className="py-8" >
      <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Yükleniyor">
        <div className="h-8 w-64 rounded bg-surface-2" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-28 rounded-xl bg-surface-2" />
          ))}
        </div>
        <div className="h-96 rounded-xl bg-surface-2" />
      </div>
    </Container>
  );
}
