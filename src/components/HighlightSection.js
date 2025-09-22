import React from 'react';

const HighlightSection = ({ title, coins, type = 'list' }) => {
  const getColorClass = (change) => {
    return change > 0 ? 'text-green-600' : 'text-red-600';
  };

  const formatPrice = (price) => {
    if (price >= 1000000) return `$${(price / 1000000).toFixed(1)}M`;
    if (price >= 1000) return `$${(price / 1000).toFixed(1)}K`;
    return `$${price.toFixed(4)}`;
  };

  const Icon = ({ type }) => {
    const icons = {
      trending: '🔥',
      gainers: '📈',
      losers: '📉',
      volume: '📊'
    };
    return <span className="text-2xl mr-2">{icons[type] || '📊'}</span>;
  };

  if (type === 'grid') {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Icon type={title.toLowerCase().includes('trending') ? 'trending' : 
                   title.toLowerCase().includes('gainer') ? 'gainers' :
                   title.toLowerCase().includes('loser') ? 'losers' : 'volume'} />
          {title}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {coins.slice(0, 6).map((coin, index) => (
            <div key={coin.id || coin.item?.id || index} className="group cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <img 
                    src={coin.image || coin.item?.thumb} 
                    alt={coin.name || coin.item?.name}
                    className="w-8 h-8 rounded-full mr-3 group-hover:scale-110 transition-transform"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {coin.name || coin.item?.name}
                    </p>
                    <p className="text-xs text-gray-500 capitalize truncate">
                      {(coin.symbol || coin.item?.symbol).toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    {formatPrice(coin.current_price || coin.item?.price_btc * 60000)}
                  </p>
                  <p className={`text-xs font-medium ${
                    getColorClass(coin.price_change_percentage_24h_in_currency || coin.item?.price_change_percentage_24h_in_currency)
                  }`}>
                    {(coin.price_change_percentage_24h_in_currency || coin.item?.price_change_percentage_24h_in_currency)?.toFixed(2)}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {coins.length > 6 && (
          <div className="mt-4 text-center">
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View all +{coins.length - 6}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Icon type={title.toLowerCase().includes('trending') ? 'trending' : 
                 title.toLowerCase().includes('gainer') ? 'gainers' :
                 title.toLowerCase().includes('loser') ? 'losers' : 'volume'} />
        {title}
      </h3>
      <div className="space-y-3">
        {coins.slice(0, 8).map((coin, index) => (
          <div 
            key={coin.id || coin.item?.id || index} 
            className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 rounded-lg transition-colors group cursor-pointer"
          >
            <div className="flex items-center min-w-0 flex-1">
              <img 
                src={coin.image || coin.item?.thumb} 
                alt={coin.name || coin.item?.name}
                className="w-6 h-6 rounded-full mr-3 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {coin.name || coin.item?.name}
                </p>
                <p className="text-xs text-gray-500 capitalize truncate">
                  {(coin.symbol || coin.item?.symbol).toUpperCase()}
                </p>
              </div>
            </div>
            <div className="text-right ml-4 flex-shrink-0">
              <p className="text-sm font-semibold text-gray-900">
                {formatPrice(coin.current_price || coin.item?.price_btc * 60000)}
              </p>
              <p className={`text-xs font-medium ${
                getColorClass(coin.price_change_percentage_24h_in_currency || coin.item?.price_change_percentage_24h_in_currency)
              }`}>
                {(coin.price_change_percentage_24h_in_currency || coin.item?.price_change_percentage_24h_in_currency)?.toFixed(2)}%
              </p>
            </div>
          </div>
        ))}
      </div>
      {coins.length > 8 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium w-full text-left">
            View all +{coins.length - 8} →
          </button>
        </div>
      )}
    </div>
  );
};

export default HighlightSection;