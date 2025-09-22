import React, { useEffect, useState } from 'react';
import Modal from 'react-modal';
import api from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CoinDetailsModal = ({ isOpen, onClose, coinId }) => {
  const [coinData, setCoinData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);

  useEffect(() => {
    if (coinId) {
      const fetchCoin = async () => {
        try {
          setLoading(true);
          setError(null);
          
          // Fetch coin details
          const [response, historyResponse] = await Promise.all([
            api.get(`/coins/${coinId}`),
            api.get(`/coins/${coinId}/market_chart`, {
              params: { vs_currency: 'usd', days: '30' }
            })
          ]);
          
          setCoinData(response.data);
          
          // Prepare chart data
          const historyData = historyResponse.data.prices.map(([timestamp, price]) => ({
            date: new Date(timestamp).toLocaleDateString(),
            price: price,
            timestamp
          }));
          setPriceHistory(historyData);
          
        } catch (e) {
          setError(e.message);
        }
        setLoading(false);
      };
      fetchCoin();
    }
  }, [coinId]);

  const formatPrice = (price) => {
    if (price >= 1_000_000_000) return `$${(price / 1_000_000_000).toFixed(2)}B`;
    if (price >= 1_000_000) return `$${(price / 1_000_000).toFixed(2)}M`;
    if (price >= 1_000) return `$${(price / 1_000).toFixed(2)}K`;
    return `$${price.toLocaleString()}`;
  };

  if (!isOpen) return null;

  const customStyles = {
    overlay: {
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      zIndex: 1000
    },
    content: {
      top: '50%',
      left: '50%',
      right: 'auto',
      bottom: 'auto',
      marginRight: '-50%',
      transform: 'translate(-50%, -50%)',
      border: 'none',
      borderRadius: '16px',
      padding: '0',
      maxWidth: '800px',
      maxHeight: '90vh',
      width: '90vw',
      overflow: 'hidden'
    }
  };

  const StatCard = ({ title, value, change, isPositive }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
      <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
      <div className="flex items-baseline justify-between">
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {change !== undefined && (
          <span className={`text-sm font-medium px-2 py-1 rounded-full ${
            isPositive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {change > 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      style={customStyles}
      contentLabel="Coin Details"
      ariaHideApp={false}
    >
      <div className="flex flex-col h-full max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white p-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {coinData && (
              <>
                <img 
                  src={coinData.image?.large} 
                  alt={coinData.name}
                  className="w-16 h-16 rounded-full ring-2 ring-white ring-opacity-20"
                  onError={(e) => {
                    e.target.src = `https://via.placeholder.com/64/6b7280/ffffff?text=${coinData.symbol?.toUpperCase()}`;
                  }}
                />
                <div>
                  <h2 className="text-2xl font-bold">{coinData.name}</h2>
                  <p className="text-blue-100">({coinData.symbol?.toUpperCase()})</p>
                </div>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="space-y-4">
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-600 mb-4">⚠️</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load coin data</h3>
              <p className="text-gray-500 mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : coinData ? (
            <>
              {/* Price Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                  title="Current Price"
                  value={formatPrice(coinData.market_data.current_price.usd)}
                />
                <StatCard
                  title="Market Cap"
                  value={formatPrice(coinData.market_data.market_cap.usd)}
                  change={coinData.market_data.market_cap_change_percentage_24h}
                  isPositive={coinData.market_data.market_cap_change_percentage_24h > 0}
                />
                <StatCard
                  title="24h Volume"
                  value={formatPrice(coinData.market_data.total_volume.usd)}
                  change={coinData.market_data.price_change_percentage_24h}
                  isPositive={coinData.market_data.price_change_percentage_24h > 0}
                />
              </div>

              {/* Price Chart */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Chart (30 days)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={priceHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#64748b" 
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="#64748b" 
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${value.toLocaleString()}`}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                        formatter={(value) => [`$${value.toLocaleString()}`, 'Price']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                        dot={false}
                        activeDot={{
                          r: 6,
                          fill: '#3b82f6',
                          strokeWidth: 2,
                          stroke: 'white'
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Description */}
              {coinData.description?.en && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">About {coinData.name}</h3>
                  <div className="prose max-w-none text-gray-700">
                    <p className="whitespace-pre-wrap">{coinData.description.en.substring(0, 500)}...</p>
                  </div>
                  <a 
                    href={coinData.links?.homepage?.[0]} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Visit Website →
                  </a>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </Modal>
  );
};

export default CoinDetailsModal;