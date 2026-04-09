'use client';

import { useState, useEffect, useMemo } from 'react';
import { Cart } from './types';

interface Props {
  initialData?: Cart[];
  mode: string;
}

export default function CartListClient({ initialData, mode }: Props) {
  const [carts, setCarts] = useState<Cart[]>(initialData || []);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState('');

  // States cho filter, sort và pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'total' | 'discountedTotal' | 'totalProducts'>('total');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  // Fetch dữ liệu ở phía Client (dùng cho CSR)
  useEffect(() => {
    if (!initialData) {
      setLoading(true);
      fetch('https://dummyjson.com/carts')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch carts');
          return res.json();
        })
        .then((data) => {
          setCarts(data.carts);
          setLoading(false);
        })
        .catch(() => {
          setError('Failed to fetch carts');
          setLoading(false);
        });
    }
  }, [initialData]);

  // Reset về trang 1 mỗi khi thay đổi search hoặc sort
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy, sortOrder]);

  // Xử lý Search và Sort
  const processedCarts = useMemo(() => {
    let result = [...carts];

    // Lọc theo cart.id hoặc product.title
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(
        (cart) =>
          cart.id.toString().includes(lowerSearch) ||
          cart.products.some((p) => p.title.toLowerCase().includes(lowerSearch))
      );
    }

    // Sắp xếp
    result.sort((a, b) => {
      const valA = a[sortBy];
      const valB = b[sortBy];
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    });

    return result;
  }, [carts, searchTerm, sortBy, sortOrder]);

  // Cắt mảng theo phân trang
  const totalPages = Math.ceil(processedCarts.length / ITEMS_PER_PAGE) || 1;
  const paginatedCarts = processedCarts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Helper format số có dấu phẩy
  const formatNumber = (num: number) =>
    new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(num);

  if (loading) return <div className="p-8 text-xl">Loading carts...</div>;
  if (error) return <div className="p-8 text-xl text-red-500">{error}</div>;

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto text-sm md:text-base">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Carts — {mode}</h1>
          <p className="text-gray-500 mt-1">
            Showing {paginatedCarts.length} of {processedCarts.length} carts (page {currentPage}/{totalPages})
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search by cart id or product title..."
            className="border border-yellow-400 bg-yellow-50 px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-yellow-500 w-full md:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="border border-gray-300 px-3 py-2 rounded focus:outline-none"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
          >
            <option value="total">total</option>
            <option value="discountedTotal">discountedTotal</option>
            <option value="totalProducts">totalProducts</option>
          </select>
          <select
            className="border border-gray-300 px-3 py-2 rounded focus:outline-none"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
          >
            <option value="asc">asc</option>
            <option value="desc">desc</option>
          </select>
        </div>
      </div>

      {/* Pagination Controls Top */}
      <div className="flex items-center gap-2 mb-4">
        <button
          className="border px-3 py-1 rounded hover:bg-gray-100 disabled:opacity-50"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
        >
          Prev
        </button>
        <span>Page {currentPage} / {totalPages}</span>
        <button
          className="border px-3 py-1 rounded hover:bg-gray-100 disabled:opacity-50"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>

      {/* Cart List */}
      {paginatedCarts.length === 0 ? (
        <div className="border border-yellow-400 bg-yellow-50 p-4 text-yellow-700 rounded w-max">
          No carts match your search
        </div>
      ) : (
        <div className="space-y-8">
          {paginatedCarts.map((cart) => {
            const savings = cart.total - cart.discountedTotal;
            const savingsPercent = cart.total > 0 ? (savings / cart.total) * 100 : 0;

            return (
              <div key={cart.id} className="border border-gray-300 p-4 md:p-6 rounded-lg shadow-sm">
                
                {/* Cart Header */}
                <div className="flex flex-col lg:flex-row justify-between mb-4 gap-2">
                  <div className="font-semibold text-gray-800 flex flex-wrap gap-x-4 gap-y-1">
                    <span>Cart #{cart.id}</span>
                    <span>total: {formatNumber(cart.total)}</span>
                    <span>discountedTotal: {formatNumber(cart.discountedTotal)}</span>
                    <span className="font-normal text-gray-600">totalProducts: {cart.totalProducts}</span>
                    <span className="font-normal text-gray-600">totalQuantity: {cart.totalQuantity}</span>
                    <span className="font-normal text-gray-600">userId: {cart.userId}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-medium text-gray-800">
                      savings: {formatNumber(savings)} ({savingsPercent.toFixed(1)}%)
                    </span>
                  </div>
                </div>

                {/* Responsive Table Products */}
                <div className="overflow-x-auto mb-4 border rounded">
                  <table className="min-w-full text-left whitespace-nowrap">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-2 font-medium text-gray-600">id</th>
                        <th className="px-4 py-2 font-medium text-gray-600">title</th>
                        <th className="px-4 py-2 font-medium text-gray-600">price</th>
                        <th className="px-4 py-2 font-medium text-gray-600">quantity</th>
                        <th className="px-4 py-2 font-medium text-gray-600">discount%</th>
                        <th className="px-4 py-2 font-medium text-gray-600">total</th>
                        <th className="px-4 py-2 font-medium text-gray-600">discountedTotal</th>
                        <th className="px-4 py-2 font-medium text-gray-600">thumbnail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {cart.products.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">{p.id}</td>
                          <td className="px-4 py-3">{p.title}</td>
                          <td className="px-4 py-3">{formatNumber(p.price)}</td>
                          <td className="px-4 py-3">{p.quantity}</td>
                          <td className="px-4 py-3">{p.discountPercentage}%</td>
                          <td className="px-4 py-3">{formatNumber(p.total)}</td>
                          <td className="px-4 py-3">{formatNumber(p.discountedTotal)}</td>
                          <td className="px-4 py-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.thumbnail} alt={p.title} className="w-10 h-10 object-cover border rounded" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Raw JSON Toggle */}
                <details className="text-gray-600 cursor-pointer group">
                  <summary className="hover:text-blue-600 font-medium">Show Raw JSON</summary>
                  <pre className="mt-2 p-4 bg-gray-800 text-green-400 rounded overflow-x-auto text-xs cursor-text">
                    {JSON.stringify(cart, null, 2)}
                  </pre>
                </details>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}