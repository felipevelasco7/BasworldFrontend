import { ProductCreatedPanel } from "@/app/products/create/_components/product-created-panel";

export default async function ProductCreatedPage({
  searchParams,
}: {
  searchParams: Promise<{ productId?: string }>;
}) {
  const { productId } = await searchParams;

  return (
    <>
      {/* Sidebar overlay */}
      <div className="fixed inset-y-0 left-0 z-40 hidden w-(--sw) bg-black/40 md:block" />
      {/* Top bar overlay */}
      <div className="fixed left-0 right-0 top-0 z-40 h-(--th) bg-black/40 md:left-(--sw)" />

      <ProductCreatedPanel productId={productId ? Number(productId) : undefined} />
    </>
  );
}
