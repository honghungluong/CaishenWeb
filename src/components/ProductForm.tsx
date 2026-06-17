/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert, Sparkles, Save, Info } from 'lucide-react';
import { JadeProduct, JadeBreed, JadeColor, JadeStatus, JadeCertification } from '../types';

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (product: JadeProduct) => Promise<void>;
  editingProduct: JadeProduct | null;
  existingSkus: string[];
}

export default function ProductForm({ isOpen, onClose, onSubmit, editingProduct, existingSkus }: ProductFormProps) {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [breed, setBreed] = useState<JadeBreed>('Kính Chủng');
  const [color, setColor] = useState<JadeColor>('Đế Vương Lục');
  const [waterLevel, setWaterLevel] = useState(8);
  const [weight, setWeight] = useState(10);
  const [dimensions, setDimensions] = useState('');
  const [certification, setCertification] = useState<JadeCertification>('Đã kiểm định');
  const [certId, setCertId] = useState('');
  const [costPrice, setCostPrice] = useState(0);
  const [salePrice, setSalePrice] = useState(0);
  const [status, setStatus] = useState<JadeStatus>('Trong kho');
  const [notes, setNotes] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync state with editingProduct
  useEffect(() => {
    if (editingProduct) {
      setSku(editingProduct.sku);
      setName(editingProduct.name);
      setBreed(editingProduct.breed);
      setColor(editingProduct.color);
      setWaterLevel(editingProduct.waterLevel);
      setWeight(editingProduct.weight);
      setDimensions(editingProduct.dimensions);
      setCertification(editingProduct.certification);
      setCertId(editingProduct.certId);
      setCostPrice(editingProduct.costPrice);
      setSalePrice(editingProduct.salePrice);
      setStatus(editingProduct.status);
      setNotes(editingProduct.notes);
    } else {
      // Auto-generate starting SKU
      const randomID = Math.floor(1000 + Math.random() * 9000);
      setSku(`PT-${randomID}`);
      setName('');
      setBreed('Kính Chủng');
      setColor('Đế Vương Lục');
      setWaterLevel(8);
      setWeight(10);
      setDimensions('50.0 x 10.0 x 5.0');
      setCertification('Đã kiểm định');
      setCertId('GIA-' + Math.floor(100000 + Math.random() * 900000));
      setCostPrice(10000000);
      setSalePrice(15000000);
      setStatus('Trong kho');
      setNotes('');
    }
    setError(null);
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations:
    if (!sku.trim() || !name.trim()) {
      setError('Vui lòng nhập đầy đủ Mã SKU và Tên sản phẩm.');
      return;
    }

    if (costPrice < 0 || salePrice < 0) {
      setError('Giá của sản phẩm phải là trị số dương lớn hơn hoặc bằng 0.');
      return;
    }

    if (weight <= 0) {
      setError('Trọng lượng của ngọc cẩm thạch phải lớn hơn 0.');
      return;
    }

    if (waterLevel < 1 || waterLevel > 10) {
      setError('Chỉ số Thủy đầu phải nằm trong khoảng từ 1 đến 10.');
      return;
    }

    // SKU Unique validation when adding net new product
    if (!editingProduct && existingSkus.includes(sku.trim())) {
      setError(`Mã SKU "${sku.trim()}" này đã được sử dụng. Hãy chọn một mã SKU khác.`);
      return;
    }

    setLoading(true);
    try {
      const payload: JadeProduct = {
        sku: sku.trim(),
        name: name.trim(),
        breed,
        color,
        waterLevel,
        weight,
        dimensions: dimensions.trim() || '-',
        certification,
        certId: certification === 'Đã kiểm định' ? certId.trim() || '-' : '-',
        costPrice,
        salePrice,
        status,
        notes: notes.trim(),
      };

      await onSubmit(payload);
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Lưu thất bại. Không thể đồng bộ dòng ghi lên Google Sheet.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div id="form-modal" className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 font-sans">
        
        {/* Backdrop overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" 
        />

        {/* Modal surface */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-100 max-w-2xl w-full z-10 relative flex flex-col max-h-[90vh]"
        >
          {/* Header decorative luxury */}
          <div className="bg-emerald-950 text-white p-6 relative">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <Sparkles className="w-20 h-20 text-amber-400" />
            </div>
            <div className="flex justify-between items-center relative">
              <div>
                <span className="text-amber-500 text-[10px] uppercase font-bold tracking-widest flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> LUXURY GEMSTONE REGISTRY
                </span>
                <h3 className="text-xl font-bold font-display tracking-wider mt-1">
                  {editingProduct ? 'Chỉnh Sửa Bảo Vật Cẩm Thạch' : 'Nhập Kho Bảo Vật Cẩm Thạch'}
                </h3>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-full bg-emerald-900/50 text-emerald-200 hover:bg-emerald-900/80 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Shimmer line */}
            <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/45 to-transparent"></div>
          </div>

          {/* Form Scrollable view */}
          <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex gap-2 items-center">
                <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            )}

            {/* Field Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* SKU */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Mã định danh bảo vật (SKU) *</label>
                <input
                  id="form-sku"
                  type="text"
                  required
                  disabled={!!editingProduct} // Disable editing SKU to enforce integrity
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="E.g. PT-1002"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-600 focus:bg-white bg-slate-50 text-slate-800 uppercase disabled:opacity-70"
                />
              </div>

              {/* Tên sản phẩm */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Mô tả Kiểu dáng & Tên gọi *</label>
                <input
                  id="form-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g. Vòng bản hẹ Ngọc Kính Lục"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600"
                />
              </div>

              {/* Chủng ngọc */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Chủng Ngọc (Mạt/Kết cấu)</label>
                <select
                  id="form-breed"
                  value={breed}
                  onChange={(e) => setBreed(e.target.value as JadeBreed)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 bg-white"
                >
                  <option value="Kính Chủng">Kính Chủng (Kính Băng - Ngọc cực phẩm trong nhất)</option>
                  <option value="Lão Khanh Chủng">Lão Khanh Chủng (Ngọc khai thác hầm mỏ cổ, già dặn đặc khít)</option>
                  <option value="Băng Chủng">Băng Chủng (Trong suốt như viên đá lạnh)</option>
                  <option value="Nhu Chủng">Nhu Chủng (Trơn mịn như tương bột nếp)</option>
                  <option value="Đậu Chủng">Đậu Chủng (Nhìn rỏ các hạt đậu li ti thô hơn)</option>
                </select>
              </div>

              {/* Sắc ngọc */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Sắc Ngọc (Màu sắc)</label>
                <select
                  id="form-color"
                  value={color}
                  onChange={(e) => setColor(e.target.value as JadeColor)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 bg-white"
                >
                  <option value="Đế Vương Lục">Đế Vương Lục (Xanh bảo ngọc đế vương cực đỉnh)</option>
                  <option value="Dương Lục">Dương Lục (Xanh lá mạ non rực rỡ tươi sáng)</option>
                  <option value="Tử La Lan">Tử La Lan (Sắc tím thạch anh huyền bí hoàng gia)</option>
                  <option value="Bạch Ngọc">Bạch Ngọc (Sắc trắng tuyết mỡ cừu hòa nhã)</option>
                  <option value="Hồng Phỉ">Hồng Phỉ (Màu cam đỏ hổ phách phong thủy thần tài)</option>
                </select>
              </div>

              {/* Thủy Đầu */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider">Thủy Đầu (Độ trong: 1-10)</label>
                  <span className="text-xs font-bold text-emerald-700 font-mono">{waterLevel}/10</span>
                </div>
                <input
                  id="form-waterLevel"
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={waterLevel}
                  onChange={(e) => setWaterLevel(Number(e.target.value))}
                  className="w-full accent-emerald-700 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Trọng lượng */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Trọng Lượng (Gram/Carat) *</label>
                <input
                  id="form-weight"
                  type="number"
                  step="0.01"
                  required
                  value={weight || ''}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  placeholder="Gram"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 md:font-mono"
                />
              </div>

              {/* Kích thước */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Kích thước Dài x Rộng x Dày (mm) *</label>
                <input
                  id="form-dimensions"
                  type="text"
                  required
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="E.g., 58.2 x 12.0 x 8.0"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 md:font-mono text-xs"
                />
              </div>

              {/* Kiểm định */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Kiểm định phòng thí nghiệm</label>
                <select
                  id="form-certification"
                  value={certification}
                  onChange={(e) => setCertification(e.target.value as JadeCertification)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 bg-white"
                >
                  <option value="Đã kiểm định">Đã kiểm định (Có chứng thư vật lý đi kèm)</option>
                  <option value="Chưa kiểm định">Chưa kiểm định (Mua dạng phôi mộc)</option>
                </select>
              </div>

              {/* Cert ID */}
              {certification === 'Đã kiểm định' && (
                <div>
                  <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Mã Số Chứng Thư Kiểm Định</label>
                  <input
                    id="form-certId"
                    type="text"
                    required
                    value={certId}
                    onChange={(e) => setCertId(e.target.value)}
                    placeholder="E.g. GIA-91238918"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 md:font-mono text-xs font-semibold"
                  />
                </div>
              )}

              {/* Trạng thái */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Trạng thái trưng bày</label>
                <select
                  id="form-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as JadeStatus)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600 bg-white"
                >
                  <option value="Trong kho">Trong kho (Lưu tủ khóa tổng)</option>
                  <option value="Đang trưng bày">Đang trưng bày (Trưng bệ gương showroom)</option>
                  <option value="Đã bán">Đã bán (Khóa sổ giao dịch)</option>
                </select>
              </div>

              {/* Giá vốn */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Giá vốn nhập ngọc (VNĐ)</label>
                <input
                  id="form-costPrice"
                  type="number"
                  required
                  value={costPrice || ''}
                  onChange={(e) => setCostPrice(Number(e.target.value))}
                  placeholder="Giá vốn"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 md:font-mono"
                />
              </div>

              {/* Giá bán niêm yết */}
              <div>
                <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Giá bán niêm yết (VNĐ) *</label>
                <input
                  id="form-salePrice"
                  type="number"
                  required
                  value={salePrice || ''}
                  onChange={(e) => setSalePrice(Number(e.target.value))}
                  placeholder="Giá niêm yết"
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:outline-none focus:border-emerald-600 md:font-mono"
                />
              </div>

            </div>

            {/* Notes */}
            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">Đặc điểm nhận dạng, bông ngọc, nứt hoặc lỗi nếu có *</label>
              <textarea
                id="form-notes"
                rows={3}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g. Không nứt, bông tuyết trắng li ti mịn, gân thủy lục bảo nổi nhẹ..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
              />
            </div>

            {/* Footer buttons */}
            <div className="pt-4 border-t border-slate-100 flex gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl text-slate-500 border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                id="btn-save-product"
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 text-xs font-semibold rounded-xl text-white bg-emerald-800 hover:bg-emerald-700 transition-all shadow-md cursor-pointer flex items-center gap-1.5"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang đồng bộ Sheets...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Lưu bảo vật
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
