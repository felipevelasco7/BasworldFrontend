import { notFound } from "next/navigation";
import { getProductById } from "@/lib/api/products";
import { ProductDetailsCard } from "@/components/products/product-details-card";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const normalizedId = decodeURIComponent(id).trim();

  try {
    const product = await getProductById(normalizedId);

    return (
      <div className="space-y-6">
        <ProductDetailsCard product={product} />
      </div>
    );
  } catch (error) {
    notFound();
  }
}
