import React, { useState, useEffect } from 'react';
import api from '../services/api';
import CoinRow from './CoinRow';
import CoinDetailsModal from './CoinDetailsModal';

const serverSortMap = {
    market_cap: 'market_cap',
    current_price: 'price',
    total_volume: 'volume',
    price_change_percentage_24h_in_currency: '24h',
};

const AllCoins = () => {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [coinsList, setCoinsList] = useState([]);
  const [sortKey, setSortKey] = useState('market_cap');
  const [sortDir, setSortDir] = useState('desc');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCoinId, setSelectedCoinId] = useState(null);

  const perPage = 50;

  useEffect(() => {
    const fetchCoinsList = async () => {
      try {
        const response = await api.get('/coins/list');
        setCoinsList(response.data);
        setTotalPages(Math.ceil(response.data.length / perPage));
      } catch (e) {
        console.error(e);
      }
    };
    fetchCoinsList();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const fetchCoins = async () => {
      setLoading(true);
      setError(null);
      try {
        let response;
        const isSearch = !!debouncedSearch;
        let params = { vs_currency: 'usd', price_change_percentage: '1h,24h,7d', sparkline: true };

        if (isSearch) {
          const lowerTerm = debouncedSearch.toLowerCase();
          const filtered = coinsList.filter(
            (c) => c.name.toLowerCase().includes(lowerTerm) || c.symbol.toLowerCase().includes(lowerTerm)
          );
          const ids = filtered.map((c) => c.id).join(',');
          if (!ids) {
            setCoins([]);
            return;
          }
          params = { ...params, ids };
        } else {
          params = { ...params, per_page: perPage, page };
          const serverKey = serverSortMap[sortKey];
          if (serverKey) {
            params.order = `${serverKey}_${sortDir}`;
          }
        }

        response = await api.get('/coins/markets', { params });
        let data = response.data;

        // Client-side sort if needed
        if (isSearch || !serverSortMap[sortKey]) {
          data = data.sort((a, b) => {
            let valA = a[sortKey];
            let valB = b[sortKey];
            if (sortDir === 'desc') return valB - valA;
            return valA - valB;
          });
        }

        setCoins(data);
      } catch (e) {
        setError(e.message);
      }
      setLoading(false);
    };
    fetchCoins();
  }, [page, debouncedSearch, sortKey, sortDir, coinsList]);

  const handleSort = (key) => {
    if (key === sortKey) {
      setSortDir(sortDir === 'desc' ? 'asc' : 'desc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  const openModal = (id) => {
    setSelectedCoinId(id);
    setModalOpen(true);
  };

  const SortIcon = ({ isActive, direction }) => (
    <svg className={`w-4 h-4 ml-1 transition-transform ${isActive && direction === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );

  const SkeletonRow = () => (
    <tr className="border-b">
      {Array.from({ length: 9 }).map((_, i) => (
        <td key={i} className="py-2 px-4">
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
        </td>
      ))}
    </tr>
  );

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold text-gray-900 flex items-center">
        <span className="mr-2">📊</span>
        All Cryptocurrencies
        <span className="ml-2 text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {coins.length} coins
        </span>
    </h2>
      <input
        type="text"
        placeholder="Search by name or symbol"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-4 pl-4 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white shadow-sm w-full max-w-md"
      />
      {error && (
        <div className="text-red-500 mb-4">
          Error: {error} <button onClick={() => setPage(page)} className="underline">Retry</button>
        </div>
      )}
      <div className='overflow-x-auto'>
      <table className="w-full border-collapse">
        <thead>
            <tr>
                {[
                    { key: 'market_cap_rank', label: 'Rank', sortable: true },
                    { key: 'name', label: 'Name', sortable: false },
                    { key: 'current_price', label: 'Price', sortable: true },
                    { key: 'price_change_percentage_1h_in_currency', label: '1h', sortable: true },
                    { key: 'price_change_percentage_24h_in_currency', label: '24h', sortable: true },
                    { key: 'price_change_percentage_7d_in_currency', label: '7d', sortable: true },
                    { key: 'total_volume', label: 'Volume', sortable: true },
                    { key: 'market_cap', label: 'Market Cap', sortable: true },
                    { key: 'sparkline', label: 'Chart', sortable: false }
                ].map((header) => (
                    <th 
                    key={header.key}
                    className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 ${
                        header.sortable ? 'cursor-pointer hover:bg-gray-100 transition-colors' : ''
                    }`}
                    onClick={() => handleSort(header.key)}
                    >
                    <div className="flex items-center">
                        {header.label}
                        {header.sortable && sortKey === header.key && (
                        <SortIcon isActive={true} direction={sortDir} />
                        )}
                    </div>
                    </th>
                ))}
                </tr>
            </thead>
            <tbody>
            {loading ? (
                Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)
            ) : coins.length === 0 ? (
                <tr><td colSpan="9" className="py-4 text-center">No results found</td></tr>
            ) : (
                coins.map((coin) => <CoinRow key={coin.id} coin={coin} onClick={() => openModal(coin.id)} />)
            )}
            </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      {!debouncedSearch && coins.length > 0 && (
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{(page - 1) * perPage + 1}</span> to{' '}
              <span className="font-medium">{Math.min(page * perPage, coinsList.length)}</span> of{' '}
              <span className="font-medium">{coinsList.length}</span> results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm font-medium text-gray-900 bg-white border border-gray-300 rounded-lg">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
      <CoinDetailsModal isOpen={modalOpen} onClose={() => setModalOpen(false)} coinId={selectedCoinId} />
    </div>
  );
};

export default AllCoins;