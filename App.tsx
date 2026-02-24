
import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import CategoryList from './components/CategoryList';
import ProductCard from './components/ProductCard';
import AuthModal from './components/AuthModal';
import SellerDashboard from './components/SellerDashboard';
import AdminDashboard from './components/AdminDashboard';
import AITools from './components/AITools';
import { AppState, Category, Product, User, Market, Order } from './types';
import { MOCK_PRODUCTS, CATEGORY_ICONS } from './constants';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    user: null,
    items: MOCK_PRODUCTS,
    orders: [
      {
        id: 'ord-1',
        buyerId: 'buyer-1',
        sellerId: 'seller-1',
        productId: '1',
        amount: 1200000,
        currency: '₦',
        status: 'Shipped',
        date: '2024-03-20T10:00:00Z',
        tracking: {
          carrier: 'DHL Nigeria',
          trackingNumber: 'DHL123456789',
          updatedAt: '2024-03-21T08:00:00Z'
        }
      },
      {
        id: 'ord-2',
        buyerId: 'buyer-1',
        sellerId: 'seller-1',
        productId: '2',
        amount: 850000,
        currency: '₦',
        status: 'Pending',
        date: '2024-03-22T14:30:00Z'
      }
    ],
    searchQuery: '',
    selectedCategory: 'All',
    selectedMarket: Market.NIGERIA,
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAIToolsOpen, setIsAIToolsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [view, setView] = useState<'home' | 'wishlist' | 'sell' | 'messages' | 'dashboard' | 'admin' | 'categories' | 'orders'>('home');
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [aiPhoneImage, setAiPhoneImage] = useState<string | null>(null);

  // Load wishlist from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('wishlist');
    if (saved) {
      try {
        setWishlist(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse wishlist', e);
      }
    }
  }, []);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => {
      const updated = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      localStorage.setItem('wishlist', JSON.stringify(updated));
      return updated;
    });
  };
  const [aiVehicleImage, setAiVehicleImage] = useState<string | null>(null);
  const [aiPropertyImage, setAiPropertyImage] = useState<string | null>(null);

  // Load AI generated phone image
  useEffect(() => {
    const safeSetItem = (key: string, value: string) => {
      try {
        sessionStorage.setItem(key, value);
      } catch (e) {
        console.warn(`Failed to save ${key} to sessionStorage:`, e);
      }
    };

    const savedPhone = sessionStorage.getItem('ai_phone_image');
    if (savedPhone) {
      setAiPhoneImage(savedPhone);
    } else {
      const generateAiPhoneImage = async () => {
        try {
          const ai = new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY || '') as string });
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [{ text: 'A high-quality, professional product photography of an iPhone 17 Pro Max and a Samsung Galaxy S25 Ultra placed side by side on a clean, minimalist surface. The lighting is sleek and modern, highlighting the premium materials and futuristic design of both flagship smartphones. 8k resolution, cinematic lighting.' }]
            }
          });
          
          let found = false;
          for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
              const base64 = `data:image/png;base64,${part.inlineData.data}`;
              setAiPhoneImage(base64);
              safeSetItem('ai_phone_image', base64);
              found = true;
              break;
            }
          }
          if (!found) throw new Error('No image data in response');
        } catch (error) {
          console.error('Failed to generate AI phone image:', error);
          setAiPhoneImage('https://picsum.photos/seed/phone_fallback/800/600');
        }
      };
      // Stagger execution to avoid rate limits
      setTimeout(generateAiPhoneImage, 100);
    }

    const savedVehicle = sessionStorage.getItem('ai_vehicle_image');
    if (savedVehicle) {
      setAiVehicleImage(savedVehicle);
    } else {
      const generateAiVehicleImage = async () => {
        try {
          const ai = new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY || '') as string });
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [{ text: 'A professional automotive photography of a Tesla Cybertruck and a modern Mercedes-Benz S-Class parked side by side in a futuristic urban setting at sunset. The sharp, angular stainless steel of the Cybertruck contrasts with the elegant, flowing lines of the Mercedes. High-end commercial look, 8k resolution.' }]
            }
          });
          
          let found = false;
          for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
              const base64 = `data:image/png;base64,${part.inlineData.data}`;
              setAiVehicleImage(base64);
              safeSetItem('ai_vehicle_image', base64);
              found = true;
              break;
            }
          }
          if (!found) throw new Error('No image data in response');
        } catch (error) {
          console.error('Failed to generate AI vehicle image:', error);
          setAiVehicleImage('https://picsum.photos/seed/vehicle_fallback/800/600');
        }
      };
      // Stagger execution to avoid rate limits
      setTimeout(generateAiVehicleImage, 1500);
    }

    const savedProperty = sessionStorage.getItem('ai_property_image');
    if (savedProperty) {
      setAiPropertyImage(savedProperty);
    } else {
      const generateAiPropertyImage = async () => {
        try {
          const ai = new GoogleGenAI({ apiKey: (process.env.GEMINI_API_KEY || '') as string });
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [{ text: 'A stunning architectural visualization of a luxurious modern mansion in the foreground with a sleek, futuristic skyscraper rising majestically in the background. The scene is set in a prestigious urban development at dusk, with elegant lighting and a clear sky. High-end real estate photography style, 8k resolution.' }]
            }
          });
          
          let found = false;
          for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
              const base64 = `data:image/png;base64,${part.inlineData.data}`;
              setAiPropertyImage(base64);
              safeSetItem('ai_property_image', base64);
              found = true;
              break;
            }
          }
          if (!found) throw new Error('No image data in response');
        } catch (error) {
          console.error('Failed to generate AI property image:', error);
          setAiPropertyImage('https://picsum.photos/seed/property_fallback/800/600');
        }
      };
      // Stagger execution to avoid rate limits
      setTimeout(generateAiPropertyImage, 3000);
    }
  }, []);

  // Load recently viewed from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentlyViewed');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validate that the products still exist in the current items list
        const validProducts = parsed.filter((p: Product) => 
          state.items.some(item => item.id === p.id)
        );
        setRecentlyViewed(validProducts);
      } catch (e) {
        console.error('Failed to parse recently viewed', e);
      }
    }
  }, [state.items]);

  const filteredItems = useMemo(() => {
    return state.items.filter((item) => {
      const matchesSearch = item.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(state.searchQuery.toLowerCase());
      const matchesCategory = state.selectedCategory === 'All' || item.category === state.selectedCategory;
      const matchesMarket = state.selectedMarket === Market.INTERNATIONAL || item.market === state.selectedMarket;
      return matchesSearch && matchesCategory && matchesMarket;
    });
  }, [state.items, state.searchQuery, state.selectedCategory, state.selectedMarket]);

  const handleLoginSuccess = (user: User) => {
    setState(prev => ({ ...prev, user }));
    setIsAuthModalOpen(false);
    if (user.role === 'admin') {
      setView('admin');
    } else if (user.role === 'seller') {
      setView('dashboard');
    }
  };

  const handleProductClick = (product: Product) => {
    // Add to recently viewed
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, 10);
      try {
        localStorage.setItem('recentlyViewed', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save recentlyViewed to localStorage:', e);
      }
      return updated;
    });

    if (!state.user) {
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedProduct(product);
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, user: null }));
    setView('home');
  };

  const handleUpdateOrder = (orderId: string, updates: Partial<Order>) => {
    setState(prev => ({
      ...prev,
      orders: prev.orders.map(order => 
        order.id === orderId ? { ...order, ...updates } : order
      )
    }));
  };

  // Prevent back button issues on mobile if product is open
  useEffect(() => {
    if (selectedProduct) {
      window.history.pushState(null, "", window.location.href);
      const onPopState = () => setSelectedProduct(null);
      window.addEventListener("popstate", onPopState);
      return () => window.removeEventListener("popstate", onPopState);
    }
  }, [selectedProduct]);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f4] lg:bg-[#f4f4f4]">
      <Navbar 
        user={state.user}
        onAuthClick={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        searchQuery={state.searchQuery}
        setSearchQuery={(q) => {
          setState(prev => ({ ...prev, searchQuery: q }));
          if (view !== 'home') setView('home');
        }}
        selectedCategory={state.selectedCategory}
        onCategoryChange={(cat) => {
          setState(prev => ({ ...prev, selectedCategory: cat }));
          if (view !== 'home') setView('home');
        }}
        selectedMarket={state.selectedMarket}
        onMarketChange={(market) => {
          setState(prev => ({ ...prev, selectedMarket: market }));
          if (view !== 'home') setView('home');
        }}
        onLogoClick={() => {
          setState(prev => ({ ...prev, selectedCategory: 'All', searchQuery: '', selectedMarket: Market.NIGERIA }));
          setView('home');
        }}
        onDashboardClick={() => setView('dashboard')}
        onWishlistClick={() => setView('wishlist')}
        onAIToolsClick={() => setIsAIToolsOpen(true)}
        showDashboard={view === 'dashboard' || view === 'admin'}
      />

      <main className={`flex-1 max-w-7xl mx-auto w-full pb-24 lg:pb-12 ${view === 'home' ? 'pt-0 lg:pt-2' : 'pt-6 px-4 sm:px-6 lg:px-8'}`}>
        {view === 'dashboard' && state.user && state.user.role === 'seller' ? (
          <SellerDashboard 
            user={state.user} 
            products={state.items} 
            orders={state.orders.filter(o => o.sellerId === state.user?.id)}
            onUpdateOrder={handleUpdateOrder}
          />
        ) : view === 'admin' && state.user && state.user.role === 'admin' ? (
          <AdminDashboard user={state.user} products={state.items} />
        ) : view === 'orders' ? (
          <div className="p-4 space-y-6">
            <h2 className="text-2xl font-black text-gray-900">My Orders</h2>
            {state.orders.length === 0 ? (
              <div className="text-center py-20 text-gray-400">You haven't placed any orders yet.</div>
            ) : (
              <div className="space-y-4">
                {state.orders.map(order => {
                  const product = state.items.find(i => i.id === order.productId);
                  return (
                    <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4">
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 border flex-shrink-0">
                            <img src={product?.image} alt="" className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 line-clamp-1">{product?.title}</h3>
                            <p className="text-xs text-gray-500">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-sm font-black text-green-600 mt-1">{order.currency}{order.amount.toLocaleString()}</p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase ${
                          order.status === 'Delivered' ? 'bg-green-100 text-green-600' :
                          order.status === 'Shipped' ? 'bg-blue-100 text-blue-600' :
                          order.status === 'Pending' ? 'bg-amber-100 text-amber-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      
                      {order.tracking && (
                        <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-2">
                          <div className="flex items-center gap-2 text-blue-600">
                            <i className="fas fa-truck text-sm"></i>
                            <span className="text-[10px] font-black uppercase tracking-wider">Tracking Information</span>
                          </div>
                          <div className="flex justify-between items-end">
                            <div>
                              <p className="text-xs font-bold text-gray-700">{order.tracking.carrier}</p>
                              <p className="text-sm font-black text-gray-900 tracking-tight">{order.tracking.trackingNumber}</p>
                            </div>
                            <p className="text-[9px] text-gray-400 font-bold uppercase">Updated {new Date(order.tracking.updatedAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : view === 'wishlist' ? (
          <div className="p-4 space-y-4">
            <h2 className="text-xl font-black text-gray-900">My Wishlist</h2>
            {wishlist.length === 0 ? (
              <div className="text-center py-20 text-gray-400">Your wishlist is empty.</div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {state.items.filter(i => wishlist.includes(i.id)).map(item => {
                  const order = state.orders.find(o => o.productId === item.id && o.buyerId === state.user?.id);
                  return (
                    <ProductCard 
                      key={item.id} 
                      product={item} 
                      onClick={handleProductClick} 
                      isSaved={wishlist.includes(item.id)}
                      onToggleSave={toggleWishlist}
                      tracking={order?.tracking}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : view === 'sell' ? (
          <div className="p-4 space-y-4">
            <h2 className="text-xl font-black text-gray-900">Sell Your Item</h2>
            <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center space-y-4">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                <i className="fas fa-camera text-3xl text-green-600"></i>
              </div>
              <h3 className="font-bold text-lg">Post an Ad</h3>
              <p className="text-sm text-gray-500">Snap a photo and start selling to millions of buyers in Nigeria!</p>
              <button className="w-full bg-green-600 text-white font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-transform">
                Post Ad Now
              </button>
            </div>
          </div>
        ) : view === 'messages' ? (
          <div className="p-4 space-y-4">
            <h2 className="text-xl font-black text-gray-900">Messages</h2>
            <div className="text-center py-20 text-gray-400">No messages yet.</div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar Navigation (Desktop only) */}
            <aside className="hidden lg:block w-72 flex-shrink-0">
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                  <span className="font-bold text-sm text-gray-700 uppercase tracking-wider">Categories</span>
                  <i className="fas fa-chevron-up text-[10px] text-gray-400"></i>
                </div>
                <div className="py-2">
                  {Object.values(Category).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setState(prev => ({ ...prev, selectedCategory: cat }))}
                      className={`w-full flex items-center justify-between px-4 py-3 hover:bg-green-50 transition-colors group ${state.selectedCategory === cat ? 'bg-green-50' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg opacity-80 group-hover:opacity-100">{CATEGORY_ICONS[cat]}</span>
                        <div className="text-left">
                          <span className={`text-sm font-medium block leading-tight ${state.selectedCategory === cat ? 'text-green-700' : 'text-gray-700'}`}>{cat}</span>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                            {Math.floor(Math.random() * 50000 + 1000).toLocaleString()} Ads
                          </span>
                        </div>
                      </div>
                      <i className="fas fa-chevron-right text-[10px] text-gray-300 group-hover:text-green-500"></i>
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Main Content Area */}
            <div className={`flex-1 space-y-6 ${view === 'home' ? 'px-0 lg:px-0' : ''}`}>
              {/* Promo Action Cards (Mobile Style) */}
              <div className="lg:hidden bg-[#121212] p-3">
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                  <div className="flex-shrink-0 w-28 h-32 bg-[#1a1a1a] rounded-xl border border-blue-500/20 p-2 flex flex-col items-center justify-between">
                    <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-puzzle-piece text-blue-400 text-xl"></i>
                    </div>
                    <span className="text-white text-[9px] font-bold text-center">Game centre</span>
                  </div>
                  <div className="flex-shrink-0 w-28 h-32 bg-[#1a1a1a] rounded-xl border border-green-500/20 p-2 flex flex-col items-center justify-between">
                    <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-laptop text-green-400 text-xl"></i>
                    </div>
                    <span className="text-white text-[9px] font-bold text-center">Apply for job</span>
                  </div>
                  <div className="flex-shrink-0 w-28 h-32 bg-[#1a1a1a] rounded-xl border border-green-500/20 p-2 flex flex-col items-center justify-between">
                    <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                      <i className="fas fa-money-bill-wave text-green-400 text-xl"></i>
                    </div>
                    <span className="text-white text-[9px] font-bold text-center">How to sell</span>
                  </div>
                </div>
              </div>

              {/* Desktop Promo Action Cards */}
              <div className="hidden lg:grid grid-cols-3 gap-3 px-4 lg:px-0">
                <div className="bg-[#e8f5e9] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border border-green-100 cursor-pointer active:scale-95 transition-transform elevation-1">
                  <img src="https://jiji.ng/static/img/main-page/job-icon.png" alt="Job" className="w-12 h-12 object-contain" />
                  <span className="font-bold text-xs text-gray-800">Apply for job</span>
                </div>
                <div className="bg-[#f1f8e9] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border border-green-50 cursor-pointer active:scale-95 transition-transform elevation-1">
                  <img src="https://jiji.ng/static/img/main-page/sell-icon.png" alt="Sell" className="w-12 h-12 object-contain" />
                  <span className="font-bold text-xs text-gray-800">How to sell</span>
                </div>
                <div className="bg-[#e8eaf6] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 border border-blue-50 cursor-pointer active:scale-95 transition-transform elevation-1">
                  <img src="https://jiji.ng/static/img/main-page/buy-icon.png" alt="Buy" className="w-12 h-12 object-contain" />
                  <span className="font-bold text-xs text-gray-800">How to buy</span>
                </div>
              </div>

              {/* Recommended Section (Mobile Rectangular Style) */}
              <section id="recommended-section" className="space-y-4 px-4 lg:px-0">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-black text-gray-900 lg:text-gray-900">Recommended for you</h2>
                  <button 
                    onClick={() => setState(prev => ({ ...prev, selectedCategory: 'All' }))}
                    className="text-green-600 text-xs font-bold hover:underline"
                  >
                    See all
                  </button>
                </div>
                <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2">
                  {[
                    { name: 'Laptops & Computers', cat: Category.ELECTRONICS, img: 'https://picsum.photos/seed/laptop/300/400' },
                    { name: 'Mobile Phones', cat: Category.MOBILE_PHONES, img: aiPhoneImage || 'https://picsum.photos/seed/smartphone/300/400' },
                    { name: 'Accessories for Phones', cat: Category.MOBILE_PHONES, img: 'https://picsum.photos/seed/acc/300/400' },
                    { name: 'Repair Services', cat: Category.REPAIR_SERVICES, img: 'https://picsum.photos/seed/repair/300/400' }
                  ].map((item, i) => (
                    <div 
                      key={i} 
                      onClick={() => setState(prev => ({ ...prev, selectedCategory: item.cat }))}
                      className="flex-shrink-0 w-28 flex flex-col gap-1.5 cursor-pointer group"
                    >
                      <div className="w-28 h-36 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                        <img 
                          src={item.img} 
                          alt={item.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[9px] font-bold text-gray-700 leading-tight line-clamp-2">
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Mobile Category Grid (Matching Image) */}
              <section className="lg:hidden bg-[#121212] p-3 pt-4">
                <div className="grid grid-cols-4 gap-y-5 gap-x-2">
                  {[
                    { name: 'Trending', icon: 'fa-fire', color: 'text-orange-500', cat: 'All' },
                    { name: 'Vehicles', icon: 'fa-car', color: 'text-blue-400', cat: Category.VEHICLES },
                    { name: 'Property', icon: 'fa-home', color: 'text-gray-300', cat: Category.LANDED_PROPERTIES },
                    { name: 'Phones & Tablets', icon: 'fa-mobile-alt', color: 'text-pink-400', cat: Category.MOBILE_PHONES },
                    { name: 'Electronics', icon: 'fa-laptop', color: 'text-blue-300', cat: Category.ELECTRONICS },
                    { name: 'Home, Furniture & Appliances', icon: 'fa-couch', color: 'text-blue-400', cat: Category.HOME_FURNITURE },
                    { name: 'Fashion', icon: 'fa-tshirt', color: 'text-red-400', cat: Category.FASHION },
                    { name: 'Beauty & Personal Care', icon: 'fa-magic', color: 'text-pink-300', cat: Category.BEAUTY_PERSONAL_CARE },
                    { name: 'Services', icon: 'fa-tools', color: 'text-gray-400', cat: Category.REPAIR_SERVICES },
                    { name: 'Repair & Construction', icon: 'fa-hard-hat', color: 'text-yellow-500', cat: Category.REPAIR_SERVICES },
                    { name: 'Commercial Equipment & Tools', icon: 'fa-industry', color: 'text-gray-500', cat: Category.WHOLESALE_FACTORY },
                    { name: 'Leisure & Activities', icon: 'fa-running', color: 'text-gray-300', cat: Category.BABIES_KIDS },
                    { name: 'Wholesale & Factory', icon: 'fa-warehouse', color: 'text-indigo-400', cat: Category.WHOLESALE_FACTORY },
                  ].map((item, i) => (
                    <div 
                      key={i} 
                      onClick={() => setState(prev => ({ ...prev, selectedCategory: item.cat as any }))}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <div className="w-12 h-12 bg-[#1a1a1a] rounded-xl flex items-center justify-center">
                        <i className={`fas ${item.icon} text-lg ${item.color}`}></i>
                      </div>
                      <span className="text-[8px] text-white/70 font-medium text-center leading-tight h-5 flex items-center">
                        {item.name}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Trending/Ads Grid */}
              <section className="space-y-4 pb-20 lg:pb-0 px-4 lg:px-0">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Trending ads</h2>
                  <div className="flex items-center gap-2">
                    <button className="p-2 bg-white rounded-lg elevation-1 text-green-600"><i className="fas fa-th-large"></i></button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                  {filteredItems.map((item) => {
                    const order = state.orders.find(o => o.productId === item.id && o.buyerId === state.user?.id);
                    return (
                      <ProductCard 
                        key={item.id} 
                        product={item} 
                        onClick={handleProductClick}
                        isSaved={wishlist.includes(item.id)}
                        onToggleSave={toggleWishlist}
                        tracking={order?.tracking}
                      />
                    );
                  })}
                </div>
              </section>

              {/* Recently Viewed Section */}
              {recentlyViewed.length > 0 && view === 'home' && state.selectedCategory === 'All' && !state.searchQuery && (
                <section className="space-y-4 pb-20 lg:pb-0 px-4 lg:px-0">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Recently Viewed</h2>
                    <button 
                      onClick={() => {
                        setRecentlyViewed([]);
                        localStorage.removeItem('recentlyViewed');
                      }}
                      className="text-gray-400 text-[10px] font-bold uppercase hover:text-red-500 transition-colors"
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                    {recentlyViewed.map((item) => (
                      <div key={item.id} className="flex-shrink-0 w-40">
                        <ProductCard 
                          product={item} 
                          onClick={handleProductClick}
                          isSaved={wishlist.includes(item.id)}
                          onToggleSave={toggleWishlist}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Android Mobile Bottom Navigation (Matching Image) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0a0a0a] border-t border-white/5 flex items-center justify-around pb-safe pt-2 z-[60] shadow-[0_-4px_10px_rgba(0,0,0,0.2)]">
        <button onClick={() => setView('home')} className={`flex flex-col items-center gap-1 p-2 ${view === 'home' ? 'text-green-500' : 'text-gray-500'}`}>
          <i className="fas fa-home text-xl"></i>
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button onClick={() => setView('wishlist')} className={`flex flex-col items-center gap-1 p-2 ${view === 'wishlist' ? 'text-green-500' : 'text-gray-500'}`}>
          <i className="far fa-heart text-xl"></i>
          <span className="text-[10px] font-bold">Wishlist</span>
        </button>
        <button onClick={() => setView('orders')} className={`flex flex-col items-center gap-1 p-2 ${view === 'orders' ? 'text-green-500' : 'text-gray-500'}`}>
          <i className="fas fa-box text-xl"></i>
          <span className="text-[10px] font-bold">Orders</span>
        </button>
        <button onClick={() => setView('sell')} className="flex flex-col items-center">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center border active:scale-90 transition-transform ${view === 'sell' ? 'bg-green-500 text-white border-green-500' : 'bg-white/10 text-white border-white/10'}`}>
            <i className="fas fa-plus"></i>
          </div>
          <span className={`text-[10px] font-bold mt-1 ${view === 'sell' ? 'text-green-500' : 'text-gray-500'}`}>Sell</span>
        </button>
        <button onClick={() => setView('messages')} className={`flex flex-col items-center gap-1 p-2 relative ${view === 'messages' ? 'text-green-500' : 'text-gray-500'}`}>
          <i className="far fa-comment-alt text-xl"></i>
          <span className="text-[10px] font-bold">Messages</span>
          <div className="absolute top-1 right-2 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-[8px] text-white font-bold border border-black">3</div>
        </button>
        <button onClick={() => { 
          if(!state.user) {
            setIsAuthModalOpen(true);
          } else {
            if (state.user.role === 'admin') setView('admin');
            else setView('dashboard');
          }
        }} className={`flex flex-col items-center gap-1 p-2 ${view === 'dashboard' || view === 'admin' ? 'text-green-500' : 'text-gray-500'}`}>
          <i className="far fa-user text-xl"></i>
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </div>

      {/* Product Detail Bottom Sheet (Mobile) or Modal (Desktop) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-end lg:items-center justify-center bg-black/80 backdrop-blur-sm px-0 lg:px-4">
          <div className="bg-white rounded-t-[2.5rem] lg:rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-y-auto animate-slide-up lg:animate-in lg:zoom-in lg:duration-300">
            <div className="lg:hidden w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-4 mb-2"></div>
            <div className="flex flex-col lg:flex-row h-full">
              <div className="lg:w-1/2 relative">
                <img src={selectedProduct.image} alt={selectedProduct.title} className="w-full h-80 lg:h-full object-cover" />
                <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md text-white rounded-full">
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              <div className="lg:w-1/2 p-6 lg:p-8 relative">
                <div className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded inline-block uppercase tracking-wider mb-2">
                  {selectedProduct.category}
                </div>
                <h2 className="text-2xl lg:text-3xl font-black text-gray-900 leading-tight mb-2">{selectedProduct.title}</h2>
                <div className="text-2xl font-black text-green-600 mb-6">
                  {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(selectedProduct.price)}
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl mb-8">
                  <p className="font-bold text-gray-800 mb-2 uppercase text-[10px] tracking-widest">Description</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{selectedProduct.description}</p>
                </div>
                
                <div className="flex gap-3 sticky bottom-0 bg-white py-4 mt-auto">
                  <button className="flex-1 bg-green-600 text-white font-black py-4 rounded-2xl elevation-2 active:scale-95 transition-all flex items-center justify-center gap-2">
                    <i className="fas fa-phone-alt"></i> Call Seller
                  </button>
                  <button className="flex-1 bg-[#25D366] text-white font-black py-4 rounded-2xl elevation-2 active:scale-95 transition-all flex items-center justify-center gap-2">
                    <i className="fab fa-whatsapp"></i> Chat
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAuthModalOpen && (
        <AuthModal 
          onClose={() => setIsAuthModalOpen(false)} 
          onSuccess={handleLoginSuccess}
        />
      )}

      {isAIToolsOpen && (
        <AITools onClose={() => setIsAIToolsOpen(false)} />
      )}
    </div>
  );
};

export default App;
