import CartListClient from '../components/CartListClient';

export default async function StaticCartsPage() {
  const res = await fetch('https://dummyjson.com/carts', {
    next: { revalidate: 60 }
  });
  if (!res.ok) throw new Error('Failed to fetch carts');
  const data = await res.json();

  return <CartListClient initialData={data.carts} mode="Static Rendering (ISR 60s)" />;
}