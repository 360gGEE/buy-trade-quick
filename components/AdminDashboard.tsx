
import React, { useMemo } from 'react';
import { Product, User } from '../types';

interface AdminDashboardProps {
  user: User;
  products: Product[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, products }) => {
  const stats = useMemo(() => {
    const totalValueNGN = products.filter(p => p.currency === '₦').reduce((acc, p) => acc + p.price, 0);
    const totalValueUSD = products.filter(p => p.currency === '$').reduce((acc, p) => acc + p.price, 0);
    const categories = products.reduce((acc: any, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});

    return {
      totalAds: products.length,
      totalValueNGN,
      totalValueUSD,
      categoryCount: Object.keys(categories).length,
      avgPrice: (totalValueNGN / (products.filter(p => p.currency === '₦').length || 1))
    };
  }, [products]);

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Admin Command Center</h1>
          <p className="text-sm text-gray-500">Welcome back, {user.name}. Monitoring marketplace performance.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors">
            <i className="fas fa-download mr-2"></i> Export Report
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-green-200 hover:bg-green-700 transition-colors">
            <i className="fas fa-plus mr-2"></i> System Alert
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <i className="fas fa-ad text-lg"></i>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Active Ads</p>
          <h3 className="text-2xl font-black text-gray-900">{stats.totalAds.toLocaleString()}</h3>
          <p className="text-[10px] text-green-600 font-bold mt-1">
            <i className="fas fa-arrow-up mr-1"></i> 12% from last month
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-4">
            <i className="fas fa-wallet text-lg"></i>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Market Value (NGN)</p>
          <h3 className="text-2xl font-black text-gray-900">
            ₦{(stats.totalValueNGN / 1000000).toFixed(1)}M
          </h3>
          <p className="text-[10px] text-green-600 font-bold mt-1">
            <i className="fas fa-arrow-up mr-1"></i> 8.4% from last month
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4">
            <i className="fas fa-users text-lg"></i>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Users</p>
          <h3 className="text-2xl font-black text-gray-900">12,482</h3>
          <p className="text-[10px] text-green-600 font-bold mt-1">
            <i className="fas fa-arrow-up mr-1"></i> 245 new today
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4">
            <i className="fas fa-chart-line text-lg"></i>
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Avg. Ad Price</p>
          <h3 className="text-2xl font-black text-gray-900">
            ₦{(stats.avgPrice / 1000).toFixed(1)}k
          </h3>
          <p className="text-[10px] text-red-500 font-bold mt-1">
            <i className="fas fa-arrow-down mr-1"></i> 2.1% from last month
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 border-b flex justify-between items-center">
            <h3 className="font-black text-gray-900 uppercase text-xs tracking-widest">Recent Marketplace Activity</h3>
            <button className="text-green-600 text-[10px] font-black uppercase hover:underline">View All</button>
          </div>
          <div className="divide-y">
            {products.slice(0, 6).map((product, i) => (
              <div key={product.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border">
                    <img src={product.image} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800 line-clamp-1">{product.title}</p>
                    <p className="text-[10px] text-gray-400 font-medium">New Ad Posted • {product.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-green-600">{product.currency}{product.price.toLocaleString()}</p>
                  <span className="text-[9px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold uppercase">{product.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Health */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-black text-gray-900 uppercase text-xs tracking-widest mb-6">System Health</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span className="text-gray-500">Server Load</span>
                  <span className="text-green-600">24%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="w-[24%] h-full bg-green-500"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span className="text-gray-500">Storage Usage</span>
                  <span className="text-orange-500">68%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="w-[68%] h-full bg-orange-500"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase mb-1">
                  <span className="text-gray-500">API Response</span>
                  <span className="text-blue-600">120ms</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="w-[15%] h-full bg-blue-500"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <i className="fas fa-shield-alt text-white"></i>
              </div>
              <h3 className="font-bold text-sm">Security Monitor</h3>
            </div>
            <p className="text-xs text-gray-400 mb-4">Marketplace security is currently optimal. No threats detected in the last 24 hours.</p>
            <div className="flex items-center gap-2 text-[10px] font-bold text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              LIVE PROTECTION ACTIVE
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
