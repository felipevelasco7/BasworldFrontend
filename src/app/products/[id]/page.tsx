import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api/products";
import { ProductDetailsCard } from "@/components/products/product-details-card";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const normalizedId = decodeURIComponent(id).trim();

  const product = await getProduct(normalizedId);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ProductDetailsCard product={product} />
    </div>
  );
}
