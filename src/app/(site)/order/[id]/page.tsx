import { OrderDone } from "@/components/market/OrderDone";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDone group={id} />;
}
