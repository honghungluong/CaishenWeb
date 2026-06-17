/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Database, PlusCircle, Link2, AlertCircle, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { SpreadsheetService } from '../services/SpreadsheetService';

interface SpreadsheetSelectionProps {
  accessToken: string;
  onSheetSelected: (sheetId: string) => void;
  onLogout: () => void;
}

export default function SpreadsheetSelection({ accessToken, onSheetSelected, onLogout }: SpreadsheetSelectionProps) {
  const [mode, setMode] = useState<'options' | 'input'>('options');
  const [sheetIdInput, setSheetIdInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-generate fresh luxury spreadsheet
  const handleCreateNew = async () => {
    setLoading(true);
    setError(null);
    try {
      const generatedId = await SpreadsheetService.createJadeSpreadsheet(accessToken);
      onSheetSelected(generatedId);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Không thể tạo mới trang tính. Bạn hãy kiểm tra lại quyền truy cập.');
    } finally {
      setLoading(false);
    }
  };

  // Link existing spreadsheet ID
  const handleLinkExisting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetIdInput.trim()) return;

    setLoading(true);
    setError(null);

    // Filter sheet ID from URL if they pasted the whole URL by mistake
    let targetId = sheetIdInput.trim();
    if (targetId.includes('/d/')) {
      const parts = targetId.split('/d/');
      if (parts[1]) {
        targetId = parts[1].split('/')[0];
      }
    }

    try {
      // Validate sheet accessibility by fetching tabs
      const tabs = await SpreadsheetService.getSpreadsheetTabs(accessToken, targetId);
      if (tabs && tabs.length > 0) {
        onSheetSelected(targetId);
      } else {
        throw new Error('Mã trang tính hợp lệ nhưng không tìm thấy Tab nào.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Không thể liên kết Trang tính này. Vui lòng kiểm tra lại ID hoặc quyền chia sẻ của tệp tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfdfb] flex flex-col justify-center items-center p-6 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-emerald-100/50 p-8"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#064e3b] text-[#fbbf24] border border-[#d4af37]/30 flex items-center justify-center mb-4 shadow-md">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-[#064e3b] tracking-wide uppercase">Cấu hình Cơ sở Dữ liệu Google Sheets</h2>
          <p className="text-slate-500 text-sm mt-1 max-w-sm">
            Hệ thống vận hành không máy chủ (Serverless), dữ liệu kho ngọc Phỉ Thúy được quản lý bảo mật trực tiếp trên tệp Google Sheet của bạn.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex gap-3 items-start">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {mode === 'options' ? (
          <div className="space-y-4">
            {/* Create option */}
            <button
              id="btn-create-sheet"
              disabled={loading}
              onClick={handleCreateNew}
              className="w-full p-5 rounded-2xl border-2 border-emerald-600/10 hover:border-emerald-600/30 bg-emerald-50/20 hover:bg-emerald-50/40 flex items-center gap-5 text-left transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center group-hover:scale-105 transition-all">
                <PlusCircle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-slate-800 text-base">Khởi tạo Trang tính Mới</h4>
                <p className="text-slate-500 text-xs mt-0.5">Tự động cấu hình các cột Phỉ Thúy, Tab hàng tháng và dữ liệu mẫu hoàng gia cực đẹp.</p>
              </div>
              <ArrowRight className="w-5 h-5 text-emerald-600 opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0" />
            </button>

            {/* Import option */}
            <button
              id="btn-link-sheet"
              disabled={loading}
              onClick={() => setMode('input')}
              className="w-full p-5 rounded-2xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 flex items-center gap-5 text-left transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition-all">
                <Link2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-slate-800 text-base">Liên kết Trang tính Có sẳn</h4>
                <p className="text-slate-500 text-xs mt-0.5">Sử dụng lại bảng tính cũ bằng cách nhập liên kết URL hoặc ID Google Sheet.</p>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-600 opacity-0 group-hover:opacity-100 transition-all transform translate-x-[-10px] group-hover:translate-x-0" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleLinkExisting} className="space-y-4">
            <div>
              <label className="block text-slate-700 font-medium text-xs mb-2 uppercase tracking-wide">
                Đường dẫn URL hoặc Spreadsheet ID:
              </label>
              <input
                id="sheet-id-input"
                type="text"
                required
                placeholder="https://docs.google.com/spreadsheets/d/.../edit"
                value={sheetIdInput}
                onChange={(e) => setSheetIdInput(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 text-slate-800 text-sm font-mono placeholder:font-sans"
              />
              <p className="text-[10px] text-slate-400 mt-2">
                * Lưu ý: Tài khoản Google đang đăng nhập của bạn phải có quyền chỉnh sửa (Edit) tệp tin này.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => setMode('options')}
                className="w-1/3 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-sm transition-all cursor-pointer"
              >
                Quay lại
              </button>
              <button
                id="btn-confirm-link"
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? 'Đang xác minh...' : 'Xác thực & Liên kết'}
              </button>
            </div>
          </form>
        )}

        {/* Loading overlay for options screen */}
        {loading && mode === 'options' && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-xs rounded-3xl flex flex-col justify-center items-center">
            <div className="w-10 h-10 border-4 border-emerald-700 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-emerald-900 font-bold text-sm">Đang khởi tạo trang dữ liệu Phỉ Thúy v4...</p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center text-xs">
          <span className="text-slate-400 font-mono">AUTHORIZED SESSION</span>
          <button
            onClick={onLogout}
            className="text-amber-700 hover:text-amber-800 font-semibold underline cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </motion.div>
    </div>
  );
}
