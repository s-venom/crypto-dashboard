import React, { useState, useEffect } from 'react';
import api from '../services/api';
import HighlightSection from './HighlightSection';

const Highlights = () => {
  const [highlightCoins, setHighlightCoins] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHighlights = async () => {
      try {
        setLoading(true);
        const [res, trendRes] = await Promise.all([
          api.get('/coins/markets', {
            params: { 
              vs_currency: 'usd', 
              per_page: 100, 
              page: 1, 
              price_change_percentage: '24h,7d',
              order: 'volume_desc'
            },
          }),
          api.get('/search/trending')
        ]);
        
        setHighlightCoins(res.data);
        setTrending(trendRes.data.coins);
      } catch (e) {
        setError(e.message);
        console.error('Failed to fetch highlights:', e);
      }
      setLoading(false);
    };
    fetchHighlights();
  }, []);

  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between py-2">
            <div className="flex items-center">
              <div className="w-6 h-6 bg-gray-200 rounded-full mr-3"></div>
              <div className="space-y-1">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
            <div className="space-y-1">
              <div className="h-4 bg-gray-200 rounded w-12"></div>
              <div className="h-3 bg-gray-200 rounded w-10"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center mb-6">
          <div className="h-6 bg-gray-200 rounded w-48 mr-3"></div>
          <div className="h-4 bg-gray-200 rounded w-24"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center">
          <svg className="w-5 h-5 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h3 className="text-sm font-medium text-red-800">Failed to load highlights</h3>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const topGainers = [...highlightCoins]
    .filter(coin => coin.price_change_percentage_24h_in_currency > 0)
    .sort((a, b) => b.price_change_percentage_24h_in_currency - a.price_change_percentage_24h_in_currency)
    .slice(0, 10);

  const topLosers = [...highlightCoins]
    .filter(coin => coin.price_change_percentage_24h_in_currency < 0)
    .sort((a, b) => a.price_change_percentage_24h_in_currency - b.price_change_percentage_24h_in_currency)
    .slice(0, 10);

  const highestVolume = [...highlightCoins]
    .sort((a, b) => b.total_volume - a.total_volume)
    .slice(0, 10);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-blue-50">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <span className="mr-2">⭐</span>
          Market Highlights
          <span className="ml-2 text-sm text-gray-500 bg-white px-2 py-1 rounded-full border">
            Live
          </span>
        </h2>
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Trending & Gainers */}
          <div className="space-y-6">
            <HighlightSection 
              title="Trending Coins" 
              coins={trending} 
              type="grid"
            />
            <HighlightSection 
              title="Top Gainers (24h)" 
              coins={topGainers} 
            />
          </div>
          
          {/* Right Column - Losers & Volume */}
          <div className="space-y-6">
            <HighlightSection 
              title="Top Losers (24h)" 
              coins={topLosers} 
            />
            <HighlightSection 
              title="Highest Volume" 
              coins={highestVolume} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Highlights;