
import React, { useState, useMemo, useEffect } from 'react';
import { Product, User, Category, Order, TrackingInfo } from '../types';

interface SellerDashboardProps {
  user: User;
  products: Product[];
  orders: Order[];
  onUpdateOrder: (orderId: string, updates: Partial<Order>) => void;
}

type Period = 'Daily' | 'Weekly' | 'Monthly';
type OrderStatusFilter = 'All' | 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

interface Review {
  id: string;
  buyerName: string;
  rating: number;
  comment: string;
  date: string;
  sellerReply?: string;
  tags?: string[];
}

const LOW_STOCK_THRESHOLD = 5;

const SellerDashboard: React.FC<SellerDashboardProps> = ({ user, products, orders, onUpdateOrder }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'listings' | 'orders' | 'settings'>('overview');
  const [listingSearchQuery, setListingSearchQuery] = useState('');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatusFilter>('All');
  const [isNewListingModalOpen, setIsNewListingModalOpen] = useState(false);
  
  const [trackingModalOrder, setTrackingModalOrder] = useState<Order | null>(null);
  const [carrier, setCarrier] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  
  // Profile form state
  const [shopName, setShopName] = useState(user.name + "'s Quick Store");
  const [shopBio, setShopBio] = useState("Premium quality goods delivered fast anywhere in Nigeria.");
  const [phone, setPhone] = useState("+234 801 234 5678");
  const [address, setAddress] = useState("Lagos, Nigeria");
  
  // Verification states
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  
  // Image states
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [shopBanner, setShopBanner] = useState<string | null>(null);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([
    { id: 'rev1', buyerName: 'Tunde Afolayan', rating: 5, comment: 'Excellent transaction! The property was exactly as described. Very professional.', date: '2024-03-15', tags: ['Authentic', 'Fast Delivery'] },
    { id: 'rev2', buyerName: 'Ngozi Obi', rating: 4, comment: 'Great phone, but shipping took an extra day. Overall satisfied.', date: '2024-03-10', tags: ['Quality Goods'] },
    { id: 'rev3', buyerName: 'Ibrahim Musa', rating: 5, comment: 'Fastest trade I have ever done on BTQA. Highly recommended.', date: '2024-03-05', sellerReply: 'Thank you for your patronage! We strive for speed.', tags: ['Responsive'] },
    { id: 'rev4', buyerName: 'Sarah Jenkins', rating: 5, comment: 'Top notch service. Will buy again!', date: '2024-02-28', tags: ['Friendly'] },
  ]);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'banner') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'profile') setProfilePic(reader.result as string);
        else setShopBanner(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRequestOtp = () => {
    if (!phone.trim()) return;
    setIsVerifying(true);
    // Simulate API call
    setTimeout(() => {
      setIsOtpSent(true);
      setIsVerifying(false);
    }, 1500);
  };

  const handleVerifyOtp = () => {
    if (otp.length < 4) return;
    setIsVerifying(true);
    // Simulate verification
    setTimeout(() => {
      setIsPhoneVerified(true);
      setIsOtpSent(false);
      setIsVerifying(false);
    }, 1500);
  };

  const handleReplySubmit = (reviewId: string) => {
    const text = replyText[reviewId];
    if (!text?.trim()) return;

    setReviews(prev => prev.map(r => 
      r.id === reviewId ? { ...r, sellerReply: text } : r
    ));
    setReplyText(prev => ({ ...prev, [reviewId]: '' }));
    setActiveReplyId(null);
  };

  const handleUpdateTracking = () => {
    if (!trackingModalOrder || !carrier || !trackingNumber) return;
    
    const tracking: TrackingInfo = {
      carrier,
      trackingNumber,
      updatedAt: new Date().toISOString()
    };
    
    onUpdateOrder(trackingModalOrder.id, { 
      status: 'Shipped',
      tracking 
    });
    
    setTrackingModalOrder(null);
    setCarrier('');
    setTrackingNumber('');
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.id.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
                          order.buyerId.toLowerCase().includes(orderSearchQuery.toLowerCase());
      const matchesStatus = orderStatusFilter === 'All' || order.status === orderStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [orders, orderSearchQuery, orderStatusFilter]);

  const ratingStats = useMemo(() => {
    const total = reviews.length;
    const avg = total > 0 ? reviews.reduce((acc, curr) => acc + curr.rating, 0) / total : 0;
    const distribution = [5, 4, 3, 2, 1].map(star => ({
      star,
      count: reviews.filter(r => r.rating === star).length,
      percentage: total > 0 ? (reviews.filter(r => r.rating === star).length / total) * 100 : 0
    }));
    return { avg, total, distribution };
  }, [reviews]);

  return (
    <div className="py-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Business Intelligence</h1>
          <p className="text-gray-500">Real-time performance metrics for your BTQA storefront.</p>
        </div>
        <button 
          onClick={() => setIsNewListingModalOpen(true)}
          className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-100 flex items-center gap-2 transform active:scale-95"
        >
          <i className="fas fa-plus"></i> List New Item
        </button>
      </div>

      <div className="flex border-b mb-8 overflow-x-auto no-scrollbar scroll-smooth">
        <button onClick={() => setActiveTab('overview')} className={`px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === 'overview' ? 'border-green-600 text-green-600 bg-green-50/30' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}><i className="fas fa-chart-pie mr-2"></i>Overview</button>
        <button onClick={() => setActiveTab('listings')} className={`px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === 'listings' ? 'border-green-600 text-green-600 bg-green-50/30' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}><i className="fas fa-list-ul mr-2"></i>Inventory</button>
        <button onClick={() => setActiveTab('orders')} className={`px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === 'orders' ? 'border-green-600 text-green-600 bg-green-50/30' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}><i className="fas fa-receipt mr-2"></i>Orders</button>
        <button onClick={() => setActiveTab('settings')} className={`px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${activeTab === 'settings' ? 'border-green-600 text-green-600 bg-green-50/30' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}><i className="fas fa-store mr-2"></i>Shop & Ratings</button>
      </div>

      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="relative flex-1 w-full">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"></i>
              <input 
                type="text" 
                placeholder="Search by Order ID or Buyer..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                value={orderSearchQuery}
                onChange={(e) => setOrderSearchQuery(e.target.value)}
              />
            </div>
            <select 
              className="px-4 py-3 rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-green-500 bg-white font-bold text-sm"
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatusFilter)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Buyer</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Tracking</th>
                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-20 text-center text-gray-400 font-medium">No orders found matching your criteria.</td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-sm font-black text-gray-900">#{order.id.slice(0, 8)}</span>
                          <p className="text-[10px] text-gray-400 font-bold uppercase">{new Date(order.date).toLocaleDateString()}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-bold text-gray-700">{order.buyerId}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-black text-green-600">{order.currency}{order.amount.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                            order.status === 'Delivered' ? 'bg-green-100 text-green-600' :
                            order.status === 'Shipped' ? 'bg-blue-100 text-blue-600' :
                            order.status === 'Pending' ? 'bg-amber-100 text-amber-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {order.tracking ? (
                            <div className="text-[10px]">
                              <p className="font-black text-gray-900 uppercase">{order.tracking.carrier}</p>
                              <p className="text-gray-400 font-bold">{order.tracking.trackingNumber}</p>
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-300 font-bold uppercase italic">Not Shipped</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {order.status === 'Pending' && (
                              <button 
                                onClick={() => setTrackingModalOrder(order)}
                                className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-blue-700 transition-colors"
                              >
                                Ship Item
                              </button>
                            )}
                            {order.status === 'Shipped' && (
                              <button 
                                onClick={() => onUpdateOrder(order.id, { status: 'Delivered' })}
                                className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-green-700 transition-colors"
                              >
                                Mark Delivered
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tracking Info Modal */}
      {trackingModalOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-xl font-black text-gray-900">Ship Order #{trackingModalOrder.id.slice(0, 8)}</h3>
              <button onClick={() => setTrackingModalOrder(null)} className="text-gray-400 hover:text-gray-600">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Shipping Carrier</label>
                <input 
                  type="text" 
                  placeholder="e.g. DHL, FedEx, GIG Logistics"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 font-semibold text-sm"
                  value={carrier}
                  onChange={(e) => setCarrier(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Tracking Number</label>
                <input 
                  type="text" 
                  placeholder="Enter tracking ID"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 font-semibold text-sm"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
              </div>
              <button 
                onClick={handleUpdateTracking}
                disabled={!carrier || !trackingNumber}
                className="w-full bg-green-600 text-white py-4 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-green-700 transition-all disabled:opacity-50 active:scale-95"
              >
                Confirm Shipment
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="relative group h-48">
              {shopBanner ? (
                <img src={shopBanner} className="w-full h-full object-cover" alt="Shop Banner" />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-green-600 to-green-400 flex items-center justify-center overflow-hidden">
                  <div className="text-white/20 text-9xl font-black absolute -bottom-10 -right-10 rotate-12">BTQA</div>
                  <i className="fas fa-image text-white/50 text-4xl relative z-10"></i>
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <div className="bg-white px-4 py-2 rounded-xl font-bold text-xs shadow-lg flex items-center gap-2"><i className="fas fa-camera"></i> Change Banner</div>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 'banner')} />
              </label>
            </div>
            
            <div className="px-8 pb-8 -mt-12 relative z-10">
              <div className="flex flex-col md:flex-row items-end gap-6 mb-8">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-3xl bg-white p-1 shadow-xl overflow-hidden border-4 border-white">
                    {profilePic ? (
                      <img src={profilePic} className="w-full h-full rounded-2xl object-cover" alt="Profile" />
                    ) : (
                      <div className="w-full h-full bg-green-100 rounded-2xl flex items-center justify-center">
                        <i className="fas fa-user-tie text-4xl text-green-600"></i>
                      </div>
                    )}
                  </div>
                  <label className="absolute bottom-2 right-2 w-10 h-10 bg-green-600 border-4 border-white rounded-full flex items-center justify-center text-white text-xs cursor-pointer shadow-lg hover:bg-green-700 transition-colors">
                    <i className="fas fa-camera"></i>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageChange(e, 'profile')} />
                  </label>
                </div>
                <div className="flex-1 pb-2">
                  <h3 className="text-2xl font-black text-gray-900">{shopName}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <i key={i} className={`fas fa-star ${i < Math.round(ratingStats.avg) ? 'text-amber-500' : 'text-gray-200'}`}></i>
                      ))}
                    </div>
                    <span className="text-sm font-black text-gray-900">{ratingStats.avg.toFixed(1)} / 5.0</span>
                    <span className="text-gray-400 text-sm font-medium">• {ratingStats.total} Verified Reviews</span>
                  </div>
                </div>
                <button className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold text-sm shadow-xl hover:shadow-gray-200 transition-all active:scale-95 mb-2">Save Changes</button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-8">
                   <h4 className="text-lg font-black text-gray-900 flex items-center gap-2">
                    <i className="fas fa-id-card text-green-600"></i>
                    Basic Information
                  </h4>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Business Name</label>
                      <input type="text" value={shopName} onChange={(e) => setShopName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-semibold" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Shop Description</label>
                      <textarea rows={4} value={shopBio} onChange={(e) => setShopBio(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"></textarea>
                    </div>

                    {/* Phone Verification Section */}
                    <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Number & Trust</label>
                        {isPhoneVerified ? (
                          <span className="text-[10px] font-black text-white bg-green-500 px-3 py-1 rounded-full flex items-center gap-1 uppercase">
                            <i className="fas fa-check-circle"></i> Verified
                          </span>
                        ) : (
                          <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-3 py-1 rounded-full uppercase">Unverified</span>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input 
                            disabled={isPhoneVerified}
                            type="text" 
                            value={phone} 
                            onChange={(e) => setPhone(e.target.value)} 
                            className={`w-full px-4 py-3 rounded-xl border ${isPhoneVerified ? 'bg-gray-100 border-gray-200' : 'border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400'} text-sm font-semibold`} 
                          />
                        </div>
                        {!isPhoneVerified && !isOtpSent && (
                          <button 
                            onClick={handleRequestOtp}
                            disabled={isVerifying}
                            className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-blue-700 transition-colors disabled:opacity-50"
                          >
                            {isVerifying ? <i className="fas fa-circle-notch fa-spin"></i> : 'Verify'}
                          </button>
                        )}
                      </div>

                      {isOtpSent && !isPhoneVerified && (
                        <div className="mt-4 p-4 bg-white rounded-xl border border-blue-200 animate-in slide-in-from-top-2 duration-300">
                          <p className="text-xs font-bold text-gray-600 mb-2">Enter 6-digit OTP sent to {phone}</p>
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              maxLength={6}
                              placeholder="000000"
                              value={otp}
                              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                              className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-center tracking-[0.5em] font-black"
                            />
                            <button 
                              onClick={handleVerifyOtp}
                              disabled={isVerifying || otp.length < 4}
                              className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold text-xs hover:bg-green-700 disabled:opacity-50 transition-colors"
                            >
                              {isVerifying ? <i className="fas fa-circle-notch fa-spin"></i> : 'Confirm'}
                            </button>
                          </div>
                          <button 
                            onClick={() => setIsOtpSent(false)}
                            className="text-[10px] text-gray-400 font-bold uppercase mt-2 hover:text-blue-600"
                          >
                            Resend Code
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Location</label>
                      <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-semibold" />
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-black text-gray-900 flex items-center gap-2">
                      <i className="fas fa-comments text-green-600"></i>
                      Detailed Review Log
                    </h4>
                  </div>
                  
                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-black text-gray-400 text-xs">
                              {rev.buyerName.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-black text-gray-900">{rev.buyerName}</span>
                              </div>
                              <div className="flex text-[10px] text-amber-500">
                                {[...Array(5)].map((_, i) => (
                                  <i key={i} className={`fas fa-star ${i < rev.rating ? 'text-amber-500' : 'text-gray-200'}`}></i>
                                ))}
                                <span className="ml-2 text-gray-400 font-bold uppercase tracking-tighter">
                                  {new Date(rev.date).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed italic">"{rev.comment}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerDashboard;
