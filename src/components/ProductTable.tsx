/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gem, 
  Award, 
  ChevronDown, 
  ChevronUp, 
  Edit3, 
  Tag, 
  Eye, 
  Info, 
  Calendar, 
  Compass,
  DollarSign
} from 'lucide-react';
import { JadeProduct } from '../types';

interface ProductTableProps {
  products: JadeProduct[];
  onEditProduct: (product: JadeProduct) => void;
  onSellProduct: (product: JadeProduct) => void;
}

export default function ProductTable({ products, onEditProduct, onSellProduct }: ProductTableProps) {
  const [expandedSku, setExpandedSku] = useState<string | null>(null);

  const toggleExpand = (sku: string) => {
    setExpandedSku(expandedSku === sku ? null : sku);
  };

  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0
    }).format(value);
  };

  const getBreedBadgeStyle = (breed: string) => {
    switch (breed) {
      case 'Kính Chủng':
        return 'bg-sky-50 text-sky-700 border-sky-300';
      case 'Lão Khanh Chủng':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold';
      case 'Băng Chủng':
        return 'bg-teal-50 text-teal-700 border-teal-300';
      case 'Nhu Chủng':
        return 'bg-purple-50 text-purple-700 border-purple-300';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-300';
    }
  };

  const getColorBadgeStyle = (color: string) => {
    switch (color) {
      case 'Đế Vương Lục':
        return 'bg-emerald-950 text-white border-emerald-800 shadow-md font-bold';
      case 'Dương Lục':
        return 'bg-emerald-100 text-emerald-800 border-emerald-400';
      case 'Tử La Lan':
        return 'bg-indigo-100 text-indigo-800 border-indigo-400';
      case 'Bạch Ngọc':
        return 'bg-slate-100 text-slate-800 border-slate-300';
      case 'Hồng Phỉ':
        return 'bg-orange-100 text-orange-850 border-orange-400 font-medium';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Trong kho':
        return 'bg-slate-100 text-slate-700 border-slate-300';
      case 'Đang trưng bày':
        return 'bg-amber-50 text-amber-700 border-amber-400 animate-pulse';
      case 'Đã bán':
        return 'bg-rose-50 text-rose-700 border-rose-300 font-bold';
      default:
        return 'bg-slate-50 text-slate-500';
    }
  };

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-100 text-center py-16 flex flex-col justify-center items-center">
        <Gem className="w-12 h-12 text-slate-200 mb-4 animate-bounce" />
        <h3 className="font-bold text-slate-700 text-lg">Không tìm thấy sản phẩm</h3>
        <p className="text-slate-400 text-sm mt-1 max-w-sm">
          Không có mảnh ngọc Phỉ Thúy nào khớp với bộ lọc tìm kiếm hiện tại của bạn.
        </p>
      </div>
    );
  }

  return (
    <div id="product-table-wrapper" className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          
          {/* Header Row */}
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-bold text-xs uppercase tracking-wider border-b border-slate-100">
              <th className="py-4.5 px-6 font-sans">Mã sản phẩm (SKU)</th>
              <th className="py-4.5 px-6 font-sans">Tên sản phẩm</th>
              <th className="py-4.5 px-6 font-sans">Chủng ngọc</th>
              <th className="py-4.5 px-6 font-sans">Sắc ngọc</th>
              <th className="py-4.5 px-6 font-sans">Thủy đầu</th>
              <th className="py-4.5 px-6 font-sans">Trọng lượng</th>
              <th className="py-4.5 px-6 font-sans">Công khai (Niêm Yết)</th>
              <th className="py-4.5 px-6 font-sans">Trạng thái</th>
              <th className="py-4.5 px-6 font-sans text-center">Tác vụ</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100">
            {products.map((product) => {
              const isExpanded = expandedSku === product.sku;

              return (
                <optgroup key={product.sku} label={product.sku} className="p-0 border-none">
                  {/* Primary Row */}
                  <tr 
                    id={`row-${product.sku}`}
                    className={`hover:bg-emerald-50/20 active:bg-slate-50 transition-all text-sm text-slate-800 font-sans cursor-pointer ${isExpanded ? 'bg-emerald-50/10' : ''}`}
                    onClick={() => toggleExpand(product.sku)}
                  >
                    
                    {/* SKU */}
                    <td className="py-4 px-6 md:font-mono text-xs font-bold text-slate-700">
                      {product.sku}
                    </td>

                    {/* Product Name */}
                    <td className="py-4 px-6 font-medium max-w-xs truncate">
                      {product.name}
                    </td>

                    {/* Breed */}
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 text-[11px] rounded-lg border ${getBreedBadgeStyle(product.breed)}`}>
                        {product.breed}
                      </span>
                    </td>

                    {/* Color */}
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 text-[11px] rounded-lg border ${getColorBadgeStyle(product.color)}`}>
                        {product.color}
                      </span>
                    </td>

                    {/* Water Level */}
                    <td className="py-4 px-6 font-bold text-center">
                      <div className="flex items-center gap-1">
                        <span className="text-emerald-700 text-xs font-mono">{product.waterLevel}</span>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <span 
                              key={idx} 
                              className={`w-1.5 h-1.5 rounded-full ${idx < Math.ceil(product.waterLevel / 2) ? 'bg-teal-500' : 'bg-slate-200'}`} 
                            />
                          ))}
                        </div>
                      </div>
                    </td>

                    {/* Weight */}
                    <td className="py-4 px-6 font-semibold font-mono text-xs text-slate-600">
                      {product.weight} g
                    </td>

                    {/* Price */}
                    <td className="py-4 px-6 font-mono text-xs font-bold text-amber-700">
                      {formatVND(product.salePrice)}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-0.5 text-[10px] rounded-md border inline-block ${getStatusBadgeStyle(product.status)}`}>
                        {product.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-center gap-2">
                        {/* Edit Button */}
                        <button
                          onClick={() => onEditProduct(product)}
                          title="Sửa chi tiết sản phẩm"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-emerald-800 hover:bg-slate-50 cursor-pointer transition-all"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Record Sale Button */}
                        {product.status !== 'Đã bán' ? (
                          <button
                            onClick={() => onSellProduct(product)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-700 shadow-xs cursor-pointer flex items-center gap-1 transition-all"
                          >
                            <Tag className="w-3.5 h-3.5" /> Chốt Bán
                          </button>
                        ) : (
                          <button
                            disabled
                            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-400 font-semibold text-xs border border-slate-200"
                          >
                            Đã bán xong
                          </button>
                        )}

                        {/* Chevron Expanded toggle */}
                        <div className="text-slate-400 hover:text-slate-600 cursor-pointer ml-1" onClick={() => toggleExpand(product.sku)}>
                          {isExpanded ? <ChevronUp className="w-4.5 h-4.5" /> : <ChevronDown className="w-4.5 h-4.5" />}
                        </div>
                      </div>
                    </td>

                  </tr>

                  {/* Expansion Row */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <tr className="bg-slate-50/50">
                        <td colSpan={9} className="p-0">
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden p-6 border-b border-slate-100"
                          >
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-700">
                              
                              {/* Left Panel: Specifications */}
                              <div className="space-y-2.5">
                                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                                  <Compass className="w-4 h-4 text-emerald-700" /> Thông Số Ngọc Học
                                </h4>
                                <div className="grid grid-cols-2 gap-2 bg-white p-3.5 rounded-2xl border border-slate-100">
                                  <span className="text-slate-400">Chủng loại mạt:</span>
                                  <span className="font-semibold">{product.breed}</span>
                                  
                                  <span className="text-slate-400">Sắc quang:</span>
                                  <span className="font-semibold">{product.color}</span>
                                  
                                  <span className="text-slate-400">Độ trong suốt:</span>
                                  <span className="font-semibold">{product.waterLevel}/10 (Thủy đầu)</span>
                                  
                                  <span className="text-slate-400">Trọng lượng tịnh:</span>
                                  <span className="font-semibold">{product.weight} g (Gram)</span>

                                  <span className="text-slate-400">Kích thước chuẩn:</span>
                                  <span className="font-semibold font-mono text-[11px]">{product.dimensions}</span>
                                </div>
                              </div>

                              {/* Center Panel: Certification */}
                              <div className="space-y-2.5">
                                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                                  <Award className="w-4 h-4 text-emerald-700" /> Bản Chứng Thư Kiểm Định
                                </h4>
                                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 space-y-2 flex flex-col justify-center h-[126px]">
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Trạng thái:</span>
                                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${product.certification === 'Đã kiểm định' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>
                                      {product.certification}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">Mã Chứng Thư:</span>
                                    <span className="font-semibold font-mono text-amber-700 text-[11px]">{product.certId}</span>
                                  </div>
                                  {product.certification === 'Đã kiểm định' && (
                                    <p className="text-[10px] text-slate-400 italic">
                                      * Chứng thư giám định đá quý tự nhiên (Type A - Ngọc tự nhiên hoàn toàn không tuyển rửa hóa chất).
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Right Panel: Value Info & Notes */}
                              <div className="space-y-2.5">
                                <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                                  <Info className="w-4 h-4 text-emerald-700" /> Giá Trị & Nhật Ký tạp chất
                                </h4>
                                <div className="bg-white p-3.5 rounded-2xl border border-slate-100 space-y-2">
                                  <div className="grid grid-cols-2 gap-1 text-slate-500">
                                    <span>Giá vốn mua:</span>
                                    <span className="font-mono text-emerald-700 font-semibold text-right">{formatVND(product.costPrice)}</span>
                                    <span>Lợi nhuận mục tiêu:</span>
                                    <span className="font-semibold text-right text-slate-700">+{Math.round(((product.salePrice - product.costPrice) / (product.costPrice || 1) * 100))}%</span>
                                  </div>
                                  <div className="border-t border-slate-100 pt-2">
                                    <span className="text-slate-400 block font-semibold mb-0.5">Nhận định tạp chất / Bông hoa ngọc:</span>
                                    <p className="text-slate-700 leading-relaxed text-[11px]">
                                      {product.notes || 'Không ghi chú nào khác.'}
                                    </p>
                                  </div>
                                </div>
                              </div>

                            </div>
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </optgroup>
              );
            })}
          </tbody>

        </table>
      </div>
    </div>
  );
}
