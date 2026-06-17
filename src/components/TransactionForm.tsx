/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, DollarSign, User, Phone, Clipboard, CheckCircle } from 'lucide-react';
import { JadeProduct } from '../types';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    product: JadeProduct,
    buyerName: string,
    buyerPhone: string,
    saleNotes: string,
    actualSalePrice: number
  ) => Promise<void>;
  product: JadeProduct | null;
}

export default function TransactionForm({ isOpen, onClose, onSubmit, product }: TransactionFormProps) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [actualSalePrice, setActualSalePrice] = useState(0);
  const [saleNotes, setSaleNotes] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setActualSalePrice(product.salePrice);
      setBuyerName('');
      setBuyerPhone('');
      setSaleNotes('');
    }
    setError(null);
  }, [product, isOpen]);

  if (!isOpen || !product) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!buyerName.trim()) {
      setError('Bạn chưa nhập Tên khách hàng giao dịch.');
      return;
    }

    if (actualSalePrice <= 0) {
      setError('Giá giao dịch thực tế phải lớn hơn 0.');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(product, buyerName.trim(), buyerPhone.trim(), saleNotes.trim(), actualSalePrice);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Không thể khóa số giao dịch vào Google Sheet. Thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div id="tx-modal" className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 font-sans">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs" 
        />

        {/* Modal body */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 max-w-md w-full z-10 relative flex flex-col"
        >
          {/* Header */}
          <div className="bg-emerald-950 text-white p-5 pr-12 relative">
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block">Giao dịch chốt đơn</span>
            <h3 className="font-display font-bold text-lg tracking-wider mt-1 text-gold-cream">
              Khóa Sổ Bán Ngọc
            </h3>
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-emerald-900/50 text-emerald-200 hover:bg-emerald-900/80 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5.5 h-5.5" />
            </button>
            <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"></div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            {/* Product summary */}
            <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-500/15 text-xs text-slate-700 space-y-2">
              <span className="text-[10px] font-bold text-amber-600 uppercase">THÔNG TIN BẢO VẬT GIAO DỊCH</span>
              <div className="flex justify-between items-center text-sm font-semibold text-slate-800">
                <span className="truncate">{product.name}</span>
                <span className="font-mono">{product.sku}</span>
              </div>
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-slate-500">
                <span>Chủng: <b>{product.breed}</b></span>
                <span>Sắc: <b>{product.color}</b></span>
                <span>Giá bán niêm yết:</span>
                <span className="font-bold text-slate-700 text-right">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.salePrice)}
                </span>
              </div>
            </div>

            {/* Buyer Name */}
            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-700" /> Tên Khách Hàng Giao Dịch *
              </label>
              <input
                id="tx-buyer-name"
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="E.g. Nguyễn Văn A"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white bg-slate-50"
              />
            </div>

            {/* Buyer Phone */}
            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-emerald-700" /> Số điện thoại / liên hệ
              </label>
              <input
                id="tx-buyer-phone"
                type="text"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="E.g. 0912345678"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 focus:bg-white bg-slate-50 md:font-mono"
              />
            </div>

            {/* Actual sale price */}
            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-700" /> Giá bán thực tế (VNĐ) *
              </label>
              <input
                id="tx-actual-price"
                type="number"
                required
                value={actualSalePrice || ''}
                onChange={(e) => setActualSalePrice(Number(e.target.value))}
                placeholder="Nhập giá quy đổi thực tế"
                className="w-full p-2.5 rounded-xl border border-amber-500/20 text-sm text-slate-850 font-bold focus:outline-none focus:border-amber-500 bg-amber-50/10 md:font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-1">* Cho phép chiết khấu hoặc tăng giá tùy lúc điều đình cùng khách quý.</p>
            </div>

            {/* Sale Notes */}
            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1 flex items-center gap-1">
                <Clipboard className="w-3.5 h-3.5 text-emerald-700" /> Ghi chú giao dịch
              </label>
              <textarea
                id="tx-notes"
                rows={2}
                value={saleNotes}
                onChange={(e) => setSaleNotes(e.target.value)}
                placeholder="E.g. Khách mua tặng gia quyến, kèm theo hộp lụa mạ vàng..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-emerald-600 bg-slate-50"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-slate-100 flex gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-500 border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                id="btn-confirm-transaction"
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl text-white bg-emerald-800 hover:bg-emerald-700 shadow-md cursor-pointer flex items-center gap-1"
              >
                {loading ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang xử lý bán...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-amber-400" /> Xác nhận chốt đơn
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
