/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Search, Filter as FilterIcon, X, SlidersHorizontal } from 'lucide-react';
import { JadeBreed, JadeColor, JadeStatus } from '../types';

interface FilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedBreed: string;
  setSelectedBreed: (breed: string) => void;
  selectedColor: string;
  setSelectedColor: (color: string) => void;
  selectedStatus: string;
  setSelectedStatus: (status: string) => void;
  maxPriceLimit: number;
  setMaxPriceLimit: (price: number) => void;
  clearAllFilters: () => void;
}

export default function Filter({
  searchQuery,
  setSearchQuery,
  selectedBreed,
  setSelectedBreed,
  selectedColor,
  setSelectedColor,
  selectedStatus,
  setSelectedStatus,
  maxPriceLimit,
  setMaxPriceLimit,
  clearAllFilters
}: FilterProps) {

  const breeds: JadeBreed[] = ['Kính Chủng', 'Lão Khanh Chủng', 'Băng Chủng', 'Nhu Chủng', 'Đậu Chủng'];
  const colors: JadeColor[] = ['Đế Vương Lục', 'Dương Lục', 'Tử La Lan', 'Bạch Ngọc', 'Hồng Phỉ'];
  const statuses: JadeStatus[] = ['Trong kho', 'Đang trưng bày', 'Đã bán'];

  const hasActiveFilters = 
    selectedBreed !== '' || 
    selectedColor !== '' || 
    selectedStatus !== '' || 
    maxPriceLimit < 500000000 || 
    searchQuery !== '';

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs space-y-4">
      {/* Top Search bar & Actions */}
      <div className="flex flex-col md:flex-row gap-3 items-center">
        {/* Search Input */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            id="filter-search-input"
            type="text"
            placeholder="Tìm theo SKU, tên sản phẩm hoặc mã chứng thư..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 text-sm text-slate-800 placeholder:text-slate-400"
          />
        </div>

        {/* Clear Filters Badge/Button */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="w-full md:w-auto px-4 py-2.5 rounded-xl border border-amber-500/10 hover:bg-amber-50 text-amber-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0"
          >
            <X className="w-4 h-4" /> Xóa bộ lọc đang chọn
          </button>
        )}
      </div>

      {/* Advanced filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-slate-50">
        
        {/* Filter 1: Breed (Chủng) */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3 text-emerald-600" /> Chủng Ngọc cẩm thạch
          </label>
          <select
            id="filter-breed"
            value={selectedBreed}
            onChange={(e) => setSelectedBreed(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 bg-slate-50 focus:outline-none focus:border-emerald-600 focus:bg-white transition-all cursor-pointer"
          >
            <option value="">Tất cả chủng ngọc</option>
            {breeds.map((breed) => (
              <option key={breed} value={breed}>{breed}</option>
            ))}
          </select>
        </div>

        {/* Filter 2: Color (Sắc) */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3 text-emerald-600" /> Sắc Ngọc (Màu sắc)
          </label>
          <select
            id="filter-color"
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 bg-slate-50 focus:outline-none focus:border-emerald-600 focus:bg-white transition-all cursor-pointer"
          >
            <option value="">Tất cả sắc ngọc</option>
            {colors.map((color) => (
              <option key={color} value={color}>{color}</option>
            ))}
          </select>
        </div>

        {/* Filter 3: Status (Trạng thái) */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3 text-emerald-600" /> Trạng thái kho hàng
          </label>
          <select
            id="filter-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 bg-slate-50 focus:outline-none focus:border-emerald-600 focus:bg-white transition-all cursor-pointer"
          >
            <option value="">Tất cả trạng thái</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {/* Filter 4: Price Constraint Slider (Khoảng giá) */}
        <div className="flex flex-col justify-end">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Giá tối đa</span>
            <span className="text-[11px] font-bold text-emerald-700">
              {maxPriceLimit >= 500000000 
                ? 'Tất cả mức giá' 
                : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(maxPriceLimit)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <input
              id="filter-price-slider"
              type="range"
              min="5000000"
              max="500000000"
              step="5000000"
              value={maxPriceLimit}
              onChange={(e) => setMaxPriceLimit(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer h-1.5 bg-slate-100 rounded-lg appearance-none"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
