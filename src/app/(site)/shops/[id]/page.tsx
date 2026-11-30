import { ShopPage } from "@/components/market/ShopPage";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ShopPage id={id} />;
}
