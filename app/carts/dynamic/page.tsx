import CartListClient from '../components/CartListClient';

export default async function DynamicCartsPage() {
  const res = await fetch('https://dummyjson.com/carts', {
    cache: 'no-store'
  });
  if (!res.ok) throw new Error('Failed to fetch carts');
  const data = await res.json();

  return <CartListClient initialData={data.carts} mode="Dynamic Rendering (no-store)" />;
}