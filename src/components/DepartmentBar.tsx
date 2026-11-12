import React from 'react';
import { useShop } from '../context/ShopContext';
import { Sparkles, Flame, Tag, Layers } from 'lucide-react';

export const DepartmentBar: React.FC = () => {
  const { selectedCategory, setSelectedCategory, setActiveView } = useShop();

  const departments = [
    { label: 'All Departments', value: 'All', icon: Layers },
    { label: 'Electronics', value: 'Electronics' },
    { label: 'Fashion', value: 'Fashion' },
    { label: 'Home & Living', value: 'Home' },
    { label: 'Beauty & Care', value: 'Beauty' }
  ];

  return (
    <nav className="bg-slate-900 border-b border-slate-800 text-slate-300 text-xs font-medium">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between overflow-x-auto no-scrollbar py-2">
        <div className="flex items-center gap-1 sm:gap-2">
          {departments.map(dept => {
            const isActive = selectedCategory === dept.value;
            return (
              <button
                key={dept.value}
                onClick={() => {
                  setSelectedCategory(dept.value);
                  setActiveView('store');
                }}
                className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-800 text-white font-semibold border border-slate-700'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                {dept.icon && <dept.icon className="w-3.5 h-3.5 text-orange-400" />}
                <span>{dept.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-4 text-xs font-semibold pl-4">
          <button
            onClick={() => {
              setSelectedCategory('All');
              setActiveView('store');
            }}
            className="flex items-center gap-1 text-amber-400 hover:text-amber-300 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            <span>Today's Deals (Up to 30% Off)</span>
          </button>
          <span className="text-slate-700">|</span>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setActiveView('store');
            }}
            className="flex items-center gap-1 text-orange-400 hover:text-orange-300 whitespace-nowrap cursor-pointer transition-colors"
          >
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span>Trending Products</span>
          </button>
          <span className="text-slate-700">|</span>
          <span className="flex items-center gap-1 text-emerald-400 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Razorpay Test Gateway Live</span>
          </span>
        </div>
      </div>
    </nav>
  );
};
