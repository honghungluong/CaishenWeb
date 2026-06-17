/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Gem, 
  TrendingUp, 
  DollarSign, 
  Award, 
  CircleDollarSign, 
  Layers,
  Palette,
  Eye
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { JadeProduct, JadeBreed, JadeColor } from '../types';

interface DashboardProps {
  products: JadeProduct[];
  transactions: any[];
}

export default function Dashboard({ products, transactions }: DashboardProps) {
  // Localized Currency Formatter
  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0
    }).format(value);
  };

  const stats = useMemo(() => {
    const totalItems = products.length;
    const inStock = products.filter(p => p.status === 'Trong kho' || p.status === 'Đang trưng bày');
    const sold = products.filter(p => p.status === 'Đã bán');
    
    const totalCostValue = inStock.reduce((sum, p) => sum + p.costPrice, 0);
    const totalSaleValue = inStock.reduce((sum, p) => sum + p.salePrice, 0);
    
    // Revenue from transactions
    const totalRevenue = transactions.reduce((sum, tx) => sum + tx.salePrice, 0);
    const totalProfit = transactions.reduce((sum, tx) => sum + (tx.salePrice - tx.costPrice), 0);
    
    const certifiedCount = products.filter(p => p.certification === 'Đã kiểm định').length;
    const certifiedPercentage = totalItems > 0 ? Math.round((certifiedCount / totalItems) * 100) : 0;

    // Breed distribution data
    const breedMap: Record<JadeBreed, number> = {
      'Kính Chủng': 0,
      'Lão Khanh Chủng': 0,
      'Băng Chủng': 0,
      'Nhu Chủng': 0,
      'Đậu Chủng': 0
    };
    
    // Color distribution data
    const colorMap: Record<JadeColor, number> = {
      'Đế Vương Lục': 0,
      'Dương Lục': 0,
      'Tử La Lan': 0,
      'Bạch Ngọc': 0,
      'Hồng Phỉ': 0
    };

    products.forEach(p => {
      if (breedMap[p.breed] !== undefined) breedMap[p.breed]++;
      if (colorMap[p.color] !== undefined) colorMap[p.color]++;
    });

    const breedData = Object.entries(breedMap).map(([name, value]) => ({ name, value })).filter(item => item.value > 0);
    const colorData = Object.entries(colorMap).map(([name, value]) => ({ name, value }));

    return {
      totalItems,
      inStockCount: inStock.length,
      exhibitingCount: products.filter(p => p.status === 'Đang trưng bày').length,
      soldCount: sold.length,
      totalCostValue,
      totalSaleValue,
      totalRevenue,
      totalProfit,
      certifiedPercentage,
      breedData,
      colorData
    };
  }, [products, transactions]);

  // Color mappings for UI charts
  const BREED_COLORS = {
    'Kính Chủng': '#0ea5e9', // Sky blue
    'Lão Khanh Chủng': '#047857', // Emerald dark
    'Băng Chủng': '#14b8a6', // Teal ice
    'Nhu Chủng': '#a855f7', // Purple lavender
    'Đậu Chủng': '#f59e0b'  // Amber gold
  };

  const COLOR_COLORS = {
    'Đế Vương Lục': '#064e3b', // Deep green
    'Dương Lục': '#10b981', // Bright emerald
    'Tử La Lan': '#a855f7', // Purple
    'Bạch Ngọc': '#e2e8f0', // Mutton white
    'Hồng Phỉ': '#f97316'  // Red philet
  };

  // Safe check if no products exist
  if (products.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-6 text-center border border-slate-100 flex flex-col justify-center items-center py-16">
        <Gem className="w-12 h-12 text-slate-300 animate-pulse mb-4" />
        <h3 className="font-bold text-slate-700 text-lg">Chưa có Dữ liệu Thống kê</h3>
        <p className="text-slate-400 text-sm max-w-sm mt-1">Đang đợi tải dữ liệu từ Google Sheet để kết xuất báo cáo kho hàng Phỉ Thúy.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bento Grid layout for KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Total Stock Count - Emerald styling */}
        <motion.div 
          className="bg-white border border-emerald-100/65 p-6 rounded-3xl shadow-xs flex flex-col justify-between relative overflow-hidden"
          whileHover={{ y: -3 }}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Tổng lượng bảo vật</p>
              <h2 className="text-3xl font-black text-emerald-950 font-sans mt-2">{stats.totalItems} <span className="text-sm font-medium text-slate-400">món</span></h2>
            </div>
            <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
              <Gem className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 flex justify-between text-[11px] text-slate-500 border-t border-slate-50 pt-3">
            <span>Trong kho: <b>{stats.inStockCount - stats.exhibitingCount}</b></span>
            <span>Trưng bày: <b>{stats.exhibitingCount}</b></span>
            <span>Đã bán: <b>{stats.soldCount}</b></span>
          </div>
        </motion.div>

        {/* KPI 2: Total Asset Valuation */}
        <motion.div 
          className="bg-[#064e3b] p-6 rounded-3xl shadow-xl flex flex-col justify-between relative overflow-hidden text-white"
          whileHover={{ y: -3 }}
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-emerald-200 text-xs font-bold uppercase tracking-wider">Giá trị kho hàng</p>
              <h2 className="text-2xl font-black text-white mt-1 leading-none max-w-[190px] truncate">{formatVND(stats.totalSaleValue)}</h2>
              <p className="text-[10px] text-emerald-300 mt-1 max-w-[190px] truncate">Giá vốn nhập: {formatVND(stats.totalCostValue)}</p>
            </div>
            <span className="p-2.5 bg-[#fbbf24] text-emerald-950 rounded-xl shadow-md shrink-0">
              <CircleDollarSign className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 relative z-10 text-[11px] text-emerald-200/90 font-medium uppercase tracking-wider border-t border-emerald-850 pt-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-[#fbbf24]" /> Sinh lời: +{Math.round(((stats.totalSaleValue - stats.totalCostValue) / (stats.totalCostValue || 1) * 100))}%
          </div>
        </motion.div>

        {/* KPI 3: Sales Performance Revenue */}
        <motion.div 
          className="bg-white border border-emerald-100/60 p-6 rounded-3xl shadow-sm flex flex-col justify-between"
          whileHover={{ y: -3 }}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Doanh thu tháng này</p>
              <h2 className="text-2xl font-black text-slate-800 mt-2">{formatVND(stats.totalRevenue)}</h2>
              <p className="text-[10px] text-emerald-700 font-bold mt-1">Lợi nhuận ròng: {formatVND(stats.totalProfit)}</p>
            </div>
            <span className="p-2.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
              <TrendingUp className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 text-[11px] text-slate-400 border-t border-slate-50 pt-3">
            Ghi nhận <b>{stats.soldCount}</b> giao dịch chốt đơn tháng này
          </div>
        </motion.div>

        {/* KPI 4: Certification rate */}
        <motion.div 
          className="bg-gradient-to-br from-[#fbbf24] to-[#f59e0b] p-6 rounded-3xl shadow-sm flex flex-col justify-between text-[#78350f]"
          whileHover={{ y: -3 }}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-[#78350f] text-xs font-bold uppercase tracking-wider">Chứng thư kiểm định</p>
              <h2 className="text-3xl font-black text-[#78350f] mt-2">{stats.certifiedPercentage}%</h2>
            </div>
            <span className="p-1.5 bg-white/30 text-white rounded-lg border border-white/20">
              <Award className="w-6 h-6 text-[#78350f]" />
            </span>
          </div>
          <div className="w-full bg-amber-950/20 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-[#78350f] h-full" style={{ width: `${stats.certifiedPercentage}%` }}></div>
          </div>
          <p className="text-[#92400e] text-[10px] font-bold mt-3 uppercase tracking-tight">Thanh tra phòng ngọc xác minh</p>
        </motion.div>

      </div>

      {/* Charts Bento Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        
        {/* Chart 1: Breed Distribution Donut (Donut) - Takes 2 columns */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs lg:col-span-2 flex flex-col">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Layers className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Phân bổ theo Chủng Ngọc</h3>
              <p className="text-[10px] text-slate-400">Phân loại cấu trúc và mạt ngọc Phỉ Thúy trong kho</p>
            </div>
          </div>

          <div className="h-60 w-full flex items-center justify-center">
            {stats.breedData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.breedData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stats.breedData.map((entry) => (
                      <Cell 
                        key={`cell-${entry.name}`} 
                        fill={BREED_COLORS[entry.name as JadeBreed] || '#94a3b8'} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} món`, 'Số lượng']} 
                    contentStyle={{ borderRadius: '12px', borderColor: '#f1f5f9' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-slate-400 text-xs">Chưa có dữ liệu chủng ngọc</span>
            )}
          </div>

          {/* Luxury Custom Legend */}
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
            {stats.breedData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span 
                  className="w-2.5 h-2.5 rounded-full shrink-0" 
                  style={{ backgroundColor: BREED_COLORS[item.name as JadeBreed] }}
                ></span>
                <span className="truncate">{item.name}: <b className="text-slate-800">{item.value}</b></span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Color Distribution (Bar Chart) - Takes 3 columns */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs lg:col-span-3 flex flex-col">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Palette className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Tần suất xuất hiện Sắc Ngọc</h3>
              <p className="text-[10px] text-slate-400">Độ phổ biến màu sắc (Đế Vương Lục là giá trị cao nhất)</p>
            </div>
          </div>

          <div className="h-60 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.colorData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <Tooltip 
                  formatter={(value) => [`${value} món`, 'Số lượng']}
                  contentStyle={{ borderRadius: '12px', borderColor: '#f1f5f9' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {stats.colorData.map((entry) => (
                    <Cell 
                      key={`cell-${entry.name}`} 
                      fill={COLOR_COLORS[entry.name as JadeColor] || '#94a3b8'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Color list help guide */}
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 justify-center text-[11px] text-slate-400">
            {Object.entries(COLOR_COLORS).map(([key, color]) => (
              <span key={key} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></span>
                {key}
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
