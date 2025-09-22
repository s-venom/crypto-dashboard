import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const CoinRow = ({ coin, onClick }) => {
  // Safe data extraction with fallbacks
  const currentPrice = coin.current_price || 0;
  const change1h = coin.price_change_percentage_1h_in_currency || 0;
  const change24h = coin.price_change_percentage_24h_in_currency || 0;
  const change7d = coin.price_change_percentage_7d_in_currency || 0;
  const totalVolume = coin.total_volume || 0;
  const marketCap = coin.market_cap || 0;
  const marketCapRank = coin.market_cap_rank || 'N/A';

  // Determine chart color based on 7-day performance
  const isGainer = change7d > 0;
  const color = isGainer ? '#059669' : '#dc2626';

  const formatPrice = (price) => {
    if (price === null || price === undefined || isNaN(price)) return '$0.00';
    
    const absPrice = Math.abs(price);
    if (absPrice >= 1_000_000_000) return `$${(absPrice / 1_000_000_000).toFixed(2)}B`;
    if (absPrice >= 1_000_000) return `$${(absPrice / 1_000_000).toFixed(2)}M`;
    if (absPrice >= 1_000) return `$${(absPrice / 1_000).toFixed(2)}K`;
    return `$${absPrice.toFixed(2)}`;
  };

  const formatLargeNumber = (num) => {
    if (num === null || num === undefined || isNaN(num)) return '0';
    
    const absNum = Math.abs(num);
    if (absNum >= 1_000_000_000) return `${(absNum / 1_000_000_000).toFixed(1)}B`;
    if (absNum >= 1_000_000) return `${(absNum / 1_000_000).toFixed(1)}M`;
    if (absNum >= 1_000) return `${(absNum / 1_000).toFixed(1)}K`;
    return absNum.toLocaleString();
  };

  const formatPercentage = (percent) => {
    if (percent === null || percent === undefined || isNaN(percent)) return '0.00%';
    return `${percent > 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  // Enhanced Sparkline Component
  const EnhancedSparkline = ({ data, color, coinId }) => {
    if (!data || data.length < 2) {
      return (
        <div className="w-20 h-8 bg-gradient-to-r from-gray-100 to-gray-200 rounded animate-pulse flex items-center justify-center">
          <div className="w-12 h-2 bg-gray-300 rounded-full"></div>
        </div>
      );
    }

    // Normalize data for better visualization
    const prices = data.map(d => parseFloat(d.price)).filter(p => !isNaN(p));
    if (prices.length < 2) {
      return (
        <div className="w-20 h-8 bg-gray-100 rounded flex items-center justify-center">
          <span className="text-xs text-gray-500">No data</span>
        </div>
      );
    }

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const range = maxPrice - minPrice;
    
    // Avoid division by zero
    const normalizedData = data.map(point => {
      const price = parseFloat(point.price);
      const normalizedPrice = range > 0 ? ((price - minPrice) / range) * 100 : 50;
      return {
        ...point,
        normalizedPrice: isNaN(normalizedPrice) ? 50 : Math.max(0, Math.min(100, normalizedPrice))
      };
    });

    return (
      <div className="relative w-24 h-10 bg-gradient-to-r from-gray-50 via-white to-gray-50 rounded-lg overflow-hidden border border-gray-200">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart 
            data={normalizedData}
            margin={{ top: 8, right: 0, left: 0, bottom: 8 }}
          >
            <defs>
              <linearGradient id={`sparkGradient-${coinId}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.4}/>
                <stop offset="50%" stopColor={color} stopOpacity={0.7}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.2}/>
              </linearGradient>
              <linearGradient id={`fillGradient-${coinId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.15}/>
                <stop offset="100%" stopColor={color} stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <Line
              type="monotone"
              dataKey="normalizedPrice"
              stroke={`url(#sparkGradient-${coinId})`}
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
              connectNulls={true}
            />
          </LineChart>
        </ResponsiveContainer>
        
        {/* Zero line */}
        <div className="absolute left-0 bottom-0 right-0 h-px bg-gray-200 opacity-50"></div>
      </div>
    );
  };

  // Prepare sparkline data safely
  const chartData = coin.sparkline_in_7d?.price 
    ? coin.sparkline_in_7d.price
        .map((price, index) => ({ 
          price: parseFloat(price) || 0, 
          index 
        }))
        .filter(point => point.price > 0) // Filter out invalid prices
    : [];

  return (
    <tr 
      className="hover:bg-gray-50/50 transition-all duration-150 border-b border-gray-100 group cursor-pointer" 
      onClick={onClick}
    >
      {/* Rank */}
      <td className="px-4 py-3.5 whitespace-nowrap text-sm font-medium text-gray-900">
        <div className="flex items-center">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            marketCapRank !== 'N/A' && parseInt(marketCapRank) <= 3 
              ? 'bg-yellow-100 text-yellow-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            #{marketCapRank}
          </span>
        </div>
      </td>
      
      {/* Name & Symbol */}
      <td className="px-4 py-3.5 whitespace-nowrap min-w-[200px]">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 relative">
            <img 
              className="h-10 w-10 rounded-full ring-2 ring-white/20 shadow-md group-hover:shadow-lg transition-all duration-200 object-cover" 
              src={coin.image || `https://via.placeholder.com/40x40/6b7280/ffffff?text=${(coin.symbol || '??').toUpperCase().charAt(0)}`} 
              alt={coin.name || 'Unknown'}
              loading="lazy"
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/40x40/6b7280/ffffff?text=${(coin.symbol || '??').toUpperCase().charAt(0)}`;
              }}
            />
            {/* Rank badge for top 3 */}
            {marketCapRank !== 'N/A' && parseInt(marketCapRank) <= 3 && (
              <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                parseInt(marketCapRank) === 1 ? 'bg-yellow-400' : 
                parseInt(marketCapRank) === 2 ? 'bg-gray-400' : 'bg-orange-500'
              }`}>
                {marketCapRank}
              </div>
            )}
          </div>
          <div className="ml-3 min-w-0 flex-1">
            <div className="text-sm font-semibold text-gray-900 truncate max-w-[150px]">
              {coin.name || 'Unknown Coin'}
            </div>
            <div className="flex items-center text-xs text-gray-500 capitalize mt-0.5">
              <span className="truncate max-w-[60px]">{coin.symbol || '???'}</span>
              {marketCapRank !== 'N/A' && parseInt(marketCapRank) <= 10 && (
                <span className="ml-1.5 px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] rounded-full">
                  Top {marketCapRank}
                </span>
              )}
            </div>
          </div>
        </div>
      </td>
      
      {/* Price */}
      <td className="px-4 py-3.5 whitespace-nowrap text-right">
        <div className="text-sm">
          <span className="font-semibold text-gray-900">
            {formatPrice(currentPrice)}
          </span>
          {change24h !== 0 && (
            <div className={`text-xs mt-0.5 ${
              change24h >= 0 
                ? 'text-green-600 font-medium' 
                : 'text-red-600 font-medium'
            }`}>
              {formatPercentage(change24h)}
            </div>
          )}
        </div>
      </td>
      
      {/* 1h Change */}
      <td className="px-3 py-3.5 whitespace-nowrap text-center">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          change1h >= 0 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {formatPercentage(change1h)}
        </span>
      </td>
      
      {/* 24h Change */}
      <td className="px-3 py-3.5 whitespace-nowrap text-center">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          change24h >= 0 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {formatPercentage(change24h)}
        </span>
      </td>
      
      {/* 7d Change */}
      <td className="px-3 py-3.5 whitespace-nowrap text-center">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          change7d >= 0 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {formatPercentage(change7d)}
        </span>
      </td>
      
      {/* Volume */}
      <td className="px-4 py-3.5 whitespace-nowrap text-right text-sm text-gray-900">
        {formatLargeNumber(totalVolume)}
      </td>
      
      {/* Market Cap */}
      <td className="px-4 py-3.5 whitespace-nowrap text-right">
        <div className="text-sm">
          <span className="font-semibold text-gray-900">
            {formatLargeNumber(marketCap)}
          </span>
          {change24h !== 0 && (
            <div className={`text-xs mt-0.5 ${
              change24h >= 0 
                ? 'text-green-600 font-medium' 
                : 'text-red-600 font-medium'
            }`}>
              {formatPercentage(change24h)}
            </div>
          )}
        </div>
      </td>
      
      {/* Chart */}
      <td className="px-2 py-3.5 whitespace-nowrap">
        <EnhancedSparkline 
          data={chartData} 
          color={color} 
          coinId={coin.id || 'unknown'} 
        />
      </td>
    </tr>
  );
};

export default CoinRow;