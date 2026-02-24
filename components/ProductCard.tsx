
import React from 'react';
import { Product, TrackingInfo } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: (p: Product) => void;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  tracking?: TrackingInfo;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, isSaved, onToggleSave, tracking }) => {
  const formattedPrice = `${product.currency}${product.price.toLocaleString()}`;

  // Generate a random rating and enterprise status for visual fidelity
  const rating = (4.5 + Math.random() * 0.5).toFixed(1);
  const isEnterprise = Math.random() > 0.6;

  return (
    <div 
      id={`product-card-${product.id}`}
      onClick={() => onClick(product)}
      className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer group border border-gray-100 relative h-full flex flex-col"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img 
          id={`product-image-${product.id}`}
          src={product.image} 
          alt={product.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
        />
        
        {tracking && (
          <div className="absolute bottom-0 left-0 right-0 bg-blue-600/90 backdrop-blur-sm p-1.5 text-center">
            <p className="text-[8px] font-black text-white uppercase tracking-widest flex items-center justify-center gap-1">
              <i className="fas fa-truck"></i> Shipped: {tracking.carrier}
            </p>
          </div>
        )}
        
        {/* Badges Overlay */}
        <div className="absolute top-2 left-0 flex flex-col gap-1 items-start z-10">
          {isEnterprise && (
            <div id={`enterprise-badge-${product.id}`} className="bg-gray-900/80 backdrop-blur-sm text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-r-sm tracking-widest">
              Enterprise
            </div>
          )}
        </div>

        <div className="absolute top-2 right-2 flex flex-col gap-1.5 items-end z-10">
           <div id={`verified-id-badge-${product.id}`} className="bg-white/95 backdrop-blur-sm shadow-sm px-2 py-1 rounded-full flex items-center gap-1 text-[10px] font-bold text-blue-600 border border-blue-50">
            <i className="fas fa-check-circle"></i>
            Verified ID
          </div>
          <div id={`rating-badge-${product.id}`} className="bg-white/95 backdrop-blur-sm shadow-sm px-2 py-1 rounded-full flex items-center gap-1 text-[10px] font-bold text-gray-800 border border-gray-50">
            <span className="flex items-center gap-0.5">
              {rating} <i className="fas fa-star text-amber-400"></i>
            </span>
            <span className="w-px h-2 bg-gray-200 mx-0.5"></span>
            <i className="fas fa-certificate text-blue-500 text-[9px]"></i>
          </div>
        </div>
      </div>

      <div className="p-2 lg:p-3 flex-1 flex flex-col">
        <h3 className="font-medium text-gray-800 text-[11px] lg:text-[13px] line-clamp-2 leading-snug h-8 lg:h-10 group-hover:text-green-600 transition-colors mb-1">
          {product.title}
        </h3>
        <p className="text-green-700 font-black text-sm lg:text-base mt-auto">
          {formattedPrice}
        </p>
        
        <div className="mt-1.5 pt-1.5 border-t border-gray-50 flex items-center justify-between">
          <span className="text-[8px] lg:text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
            {product.location.split(',')[0]}
          </span>
          <div className="flex gap-1.5 lg:gap-2">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                // Simulation: just trigger a phone call
                window.location.href = `tel:08000000000`;
              }}
              className="w-5 h-5 lg:w-6 lg:h-6 rounded-full border border-gray-100 flex items-center justify-center text-[8px] lg:text-[10px] text-gray-400 hover:text-green-600 hover:border-green-100 transition-colors"
            >
              <i className="fas fa-phone-alt"></i>
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave?.(product.id);
              }}
              className={`w-5 h-5 lg:w-6 lg:h-6 rounded-full border flex items-center justify-center text-[8px] lg:text-[10px] transition-colors ${isSaved ? 'bg-red-50 border-red-100 text-red-500' : 'border-gray-100 text-gray-400 hover:text-red-500 hover:border-red-100'}`}
            >
              <i className={`${isSaved ? 'fas' : 'far'} fa-heart`}></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
