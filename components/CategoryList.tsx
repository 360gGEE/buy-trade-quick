
import React from 'react';
import { Category } from '../types';
import { CATEGORY_ICONS } from '../constants';

interface CategoryListProps {
  selected: Category | 'All';
  onSelect: (cat: Category | 'All') => void;
}

const CategoryList: React.FC<CategoryListProps> = ({ selected, onSelect }) => {
  const categories = ['All', ...Object.values(Category)] as const;

  return (
    <div className="lg:hidden overflow-x-auto no-scrollbar py-4 flex gap-3">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat as Category | 'All')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all border text-xs font-bold ${
            selected === cat 
              ? 'bg-green-600 border-green-600 text-white shadow-sm' 
              : 'bg-white border-gray-200 text-gray-600 hover:border-green-400'
          }`}
        >
          <span className="text-base">
            {cat === 'All' ? <i className="fas fa-th-large"></i> : CATEGORY_ICONS[cat as Category]}
          </span>
          {cat}
        </button>
      ))}
    </div>
  );
};

export default CategoryList;
