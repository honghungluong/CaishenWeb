/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gem, 
  Layers, 
  Database, 
  LogOut, 
  PlusCircle, 
  RefreshCw, 
  History, 
  LayoutDashboard, 
  FileSpreadsheet,
  AlertTriangle,
  ExternalLink,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { User } from 'firebase/auth';
import { auth, initAuth, logout, setAccessToken } from './firebase';
import { SpreadsheetService } from './services/SpreadsheetService';
import { JadeProduct } from './types';

// Importing sub-components
import LoginScreen from './components/LoginScreen';
import SpreadsheetSelection from './components/SpreadsheetSelection';
import Dashboard from './components/Dashboard';
import Filter from './components/Filter';
import ProductTable from './components/ProductTable';
import ProductForm from './components/ProductForm';
import TransactionForm from './components/TransactionForm';

export default function App() {
  // Authentication & Auth state
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authInitialized, setAuthInitialized] = useState(false);

  // Spreadsheet selection
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [tabs, setTabs] = useState<string[]>([]);
  
  // Data State
  const [products, setProducts] = useState<JadeProduct[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // App views
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'history'>('inventory');
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [maxPriceLimit, setMaxPriceLimit] = useState(500000000); // 500 VNĐ Million

  // Loading & error monitors
  const [loading, setLoading] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);

  // Modal Open states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<JadeProduct | null>(null);
  
  const [isTxOpen, setIsTxOpen] = useState(false);
  const [sellingProduct, setSellingProduct] = useState<JadeProduct | null>(null);

  // Target Year / Month for Tab Sync
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const inventoryTabName = `Kho_Hàng_${currentYear}`;
  const salesTabName = `Giao_Dịch_${currentMonth}_${currentYear}`;

  // 1. Listen for Auth State on Launch
  useEffect(() => {
    const unsubscribe = initAuth(
      (verifiedUser, accessToken) => {
        setUser(verifiedUser);
        setToken(accessToken);
        setAuthInitialized(true);
      },
      () => {
        setUser(null);
        setToken(null);
        setAuthInitialized(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // 2. Hydrate Spreadsheet ID from client storage
  useEffect(() => {
    if (user && token) {
      const savedLink = localStorage.getItem('PHITHUY_SHEET_ID');
      if (savedLink) {
        setSheetId(savedLink);
      }
    } else {
      setSheetId(null);
    }
  }, [user, token]);

  // 3. Automatically synchronize tabs and products when Spreadsheet link is established
  useEffect(() => {
    if (token && sheetId) {
      syncAppletData();
    }
  }, [token, sheetId]);

  /**
   * Main function to fetch, parse, and structure spreadsheet records (Inventory and Logs)
   */
  const syncAppletData = async () => {
    if (!token || !sheetId) return;
    setLoading(true);
    setAppError(null);
    try {
      // Step A: Ensure core Monthly and Yearly Tabs physically exist
      await SpreadsheetService.ensureTabExists(token, sheetId, inventoryTabName, 'inventory');
      await SpreadsheetService.ensureTabExists(token, sheetId, salesTabName, 'sales');

      // Step B: Reload sheets list metadata
      const sheetTabsList = await SpreadsheetService.getSpreadsheetTabs(token, sheetId);
      setTabs(sheetTabsList);

      // Step C: Read inventory logs
      const loadedProducts = await SpreadsheetService.loadInventoryFromTab(token, sheetId, inventoryTabName);
      setProducts(loadedProducts);

      // Step D: Read sales transactions
      const loadedTxs = await SpreadsheetService.loadTransactionsFromTab(token, sheetId, salesTabName);
      setTransactions(loadedTxs);

    } catch (err: any) {
      console.error(err);
      
      // Handle OAuth session expiry
      if (err.message && (err.message.includes('401') || err.message.includes('Auth'))) {
        setAppError('Thời gian đăng nhập Google đã hết hạn. Hãy bảo mật đăng xuất và đăng nhập lại.');
      } else {
        setAppError(err.message || 'Lỗi đồng bộ bảng tính. Vui lòng kiểm tra liên kết tệp.');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Disconnect current Google sheet link
   */
  const handleChangeSheet = () => {
    const confirmChange = window.confirm('Quý nhân muốn gỡ liên kết Trang tính Google Sheets hiện tại? Dữ liệu gốc bên tài khoản của bạn sẽ không bị mất.');
    if (!confirmChange) return;

    localStorage.removeItem('PHITHUY_SHEET_ID');
    setSheetId(null);
    setProducts([]);
    setTransactions([]);
  };

  /**
   * Handle Login Success
   */
  const handleLoginSuccess = (verifiedUser: User, accessToken: string) => {
    setUser(verifiedUser);
    setToken(accessToken);
    setAccessToken(accessToken);
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setSheetId(null);
    localStorage.removeItem('PHITHUY_SHEET_ID');
    setProducts([]);
    setTransactions([]);
  };

  /**
   * Save Spreadsheet Selection
   */
  const handleSheetSelected = (selectedId: string) => {
    localStorage.setItem('PHITHUY_SHEET_ID', selectedId);
    setSheetId(selectedId);
  };

  /**
   * Create or update products
   */
  const handleSaveProduct = async (product: JadeProduct) => {
    if (!token || !sheetId) return;
    
    const isEditing = editingProduct !== null;
    
    if (isEditing) {
      // Update existing item
      await SpreadsheetService.updateProduct(token, sheetId, inventoryTabName, product);
      setProducts(prev => prev.map(p => p.sku === product.sku ? product : p));
    } else {
      // Append net new item
      await SpreadsheetService.addNewProduct(token, sheetId, inventoryTabName, product);
      setProducts(prev => [product, ...prev]);
    }

    // Refresh transactions just in case (optional)
    await syncAppletData();
  };

  /**
   * Record Transaction & transition product to SOLD State
   */
  const handleRecordTransaction = async (
    product: JadeProduct,
    buyerName: string,
    buyerPhone: string,
    saleNotes: string,
    actualSalePrice: number
  ) => {
    if (!token || !sheetId) return;

    await SpreadsheetService.recordTransaction(
      token, 
      sheetId, 
      salesTabName, 
      inventoryTabName, 
      product, 
      buyerName, 
      buyerPhone, 
      saleNotes, 
      actualSalePrice
    );

    // Prompt real-time fetch to display changes immediately
    await syncAppletData();
  };

  // Helper lists for form Validation checking
  const existingSkus = useMemo(() => products.map(p => p.sku), [products]);

  // Combined product filter selector
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = 
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.certId.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesBreed = selectedBreed === '' || p.breed === selectedBreed;
      const matchesColor = selectedColor === '' || p.color === selectedColor;
      const matchesStatus = selectedStatus === '' || p.status === selectedStatus;
      
      const matchesPrice = p.salePrice <= maxPriceLimit;

      return matchesSearch && matchesBreed && matchesColor && matchesStatus && matchesPrice;
    });
  }, [products, searchQuery, selectedBreed, selectedColor, selectedStatus, maxPriceLimit]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedBreed('');
    setSelectedColor('');
    setSelectedStatus('');
    setMaxPriceLimit(500000000);
  };

  // 4. Loading splash while Auth checks
  if (!authInitialized) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center text-white">
        <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="font-sans font-medium tracking-widest text-emerald-400 capitalize text-xs">Vui lòng đợi giây lát...</p>
      </div>
    );
  }

  // 5. Direct to login state if not authenticated
  if (!user || !token) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // 6. Direct to sheet selector if no sheet connected
  if (!sheetId) {
    return (
      <SpreadsheetSelection 
        accessToken={token} 
        onSheetSelected={handleSheetSelected}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfdfb] text-slate-800 font-sans flex flex-col pb-12">
      
      {/* 1. Header (Thanh điều hướng sang trọng) */}
      <header className="h-16 bg-[#064e3b] border-b-2 border-[#d4af37] text-white flex items-center sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full h-full flex justify-between items-center">
          {/* Logo Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#10b981] to-[#047857] rounded-lg flex items-center justify-center border border-[#fbbf24]/30 shadow-inner">
              <Gem className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg leading-tight uppercase tracking-widest">
                Cai<span className="text-[#fbbf24]">Shen</span>
              </h1>
              <p className="text-[#a7f3d0] text-[10px] font-medium tracking-tighter uppercase leading-none">
                QUẢN LÝ KHO PHỈ THÚY CAO CẤP
              </p>
            </div>
          </div>

          {/* Connected Spreadsheet quick glance & Sheet view link */}
          <div className="hidden lg:flex items-center gap-3 bg-[#065f46] border border-[#047857] py-1.5 px-4 rounded-full text-xs">
            <FileSpreadsheet className="w-4 h-4 text-emerald-200 shrink-0" />
            <div className="text-left">
              <span className="text-emerald-300 block text-[9px] font-mono leading-none">GOOGLE SHEET ACCESS</span>
              <span className="text-emerald-100 font-semibold truncate max-w-[170px] block mt-0.5">Kho Ngọc Phỉ Thúy</span>
            </div>
            <a 
              href={`https://docs.google.com/spreadsheets/d/${sheetId}/edit`} 
              target="_blank" 
              rel="noreferrer"
              className="p-1 rounded-md bg-[#064e3b] text-emerald-300 hover:text-white hover:bg-emerald-800 transition-all ml-1 cursor-pointer"
              title="Mở Google Sheet trực tiếp"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* User profile & controls */}
          <div className="flex items-center gap-3">
            {/* User photo */}
            <div className="flex items-center gap-3 border-l border-emerald-700 pl-6 h-10">
              <div className="text-right hidden md:block">
                <p className="text-white text-xs font-semibold">{user.displayName || user.email}</p>
                <p className="text-emerald-300 text-[10px] flex items-center gap-1 justify-end">● <span className="text-white/70 uppercase">Connected</span></p>
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-[#fbbf24] overflow-hidden bg-emerald-100">
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.email || 'Felix')}`} 
                  alt="avatar" 
                  className="w-full h-full"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Change sheet action button */}
            <button
              onClick={handleChangeSheet}
              title="Đổi Spreadsheet khác"
              className="p-2 text-emerald-300 hover:text-amber-500 hover:bg-emerald-900/40 bg-emerald-900/10 border border-emerald-500/5 hover:border-emerald-500/20 rounded-xl transition-all cursor-pointer flex items-center justify-center"
            >
              <Database className="w-4.5 h-4.5" />
            </button>

            {/* Logout button */}
            <button
              id="header-logout-btn"
              onClick={handleLogout}
              className="p-2 text-rose-300 hover:text-rose-100 hover:bg-rose-950/25 bg-emerald-900/10 border border-rose-500/5 rounded-xl transition-all cursor-pointer flex items-center justify-center"
              title="Đăng xuất"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. Main content area (Giới hạn tối đa 7XL) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex-1 w-full space-y-6">
        
        {/* Error Alert Bar */}
        {appError && (
          <div className="p-4 bg-amber-50 border-l-4 border-amber-500 rounded-2xl flex items-start gap-3 text-amber-900 text-xs">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Sự Cố Đồng Bộ</p>
              <p className="mt-0.5 leading-relaxed">{appError}</p>
            </div>
            <button 
              onClick={syncAppletData}
              className="px-3 py-1.5 bg-amber-600/15 text-amber-800 rounded-lg hover:bg-amber-600/25 font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Thử lại
            </button>
          </div>
        )}

        {/* 3. Navigation Bar (Tab selector) & Add action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center bg-white p-3 rounded-3xl border border-emerald-100/50 shadow-xs">
          
          <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {/* Dashboard tab button */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-all ${
                activeTab === 'dashboard' ? 'bg-[#064e3b] text-white shadow-md font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" /> Bảng phân tích Bento
            </button>
 
            {/* Inventory tab button */}
            <button
              id="tab-inventory-btn"
              onClick={() => setActiveTab('inventory')}
              className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-all ${
                activeTab === 'inventory' ? 'bg-[#064e3b] text-white shadow-md font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Gem className="w-4 h-4" /> Danh mục Kho ngọc ({products.length})
            </button>
 
            {/* Transactions History Tab */}
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 text-xs font-bold rounded-xl cursor-pointer flex items-center gap-1.5 transition-all ${
                activeTab === 'history' ? 'bg-[#064e3b] text-white shadow-md font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="w-4 h-4" /> Hóa đơn tháng {currentMonth} ({transactions.length})
            </button>
          </div>

          <div className="flex gap-2 items-center">
            {/* Action 1: Add product */}
            <button
              id="btn-add-product-modal"
              onClick={() => {
                setEditingProduct(null);
                setIsFormOpen(true);
              }}
              className="flex-1 sm:flex-initial py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer shrink-0"
            >
              <PlusCircle className="w-4 h-4 text-emerald-300" /> Nhập Kho Cẩm Thạch
            </button>

            {/* Action 2: Reload statistics */}
            <button
              onClick={syncAppletData}
              disabled={loading}
              title="Đồng bộ lại danh sách từ Google Sheets"
              className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-emerald-800 transition-all cursor-pointer disabled:opacity-55"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-700' : ''}`} />
            </button>
          </div>

        </div>

        {/* 4. Tab Context Router rendering using motion */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            {/* TAB: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <Dashboard products={products} transactions={transactions} />
            )}

            {/* TAB: INVENTORY CATALOG */}
            {activeTab === 'inventory' && (
              <div className="space-y-4">
                <Filter 
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedBreed={selectedBreed}
                  setSelectedBreed={setSelectedBreed}
                  selectedColor={selectedColor}
                  setSelectedColor={setSelectedColor}
                  selectedStatus={selectedStatus}
                  setSelectedStatus={setSelectedStatus}
                  maxPriceLimit={maxPriceLimit}
                  setMaxPriceLimit={setMaxPriceLimit}
                  clearAllFilters={clearAllFilters}
                />

                <ProductTable 
                  products={filteredProducts}
                  onEditProduct={(prod) => {
                    setEditingProduct(prod);
                    setIsFormOpen(true);
                  }}
                  onSellProduct={(prod) => {
                    setSellingProduct(prod);
                    setIsTxOpen(true);
                  }}
                />
              </div>
            )}

            {/* TAB: TRANSACTION HISTORY LEDGER */}
            {activeTab === 'history' && (
              <div id="tx-history-tab" className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Nhật ký hóa đơn bán ngọc</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Sổ cái tự động ghi nhận các giao dịch bán ngọc trong tháng {currentMonth}/{currentYear} từ Google Sheets</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-500/10 px-3 py-1 rounded-full uppercase tracking-wider font-mono">
                    Tab: {salesTabName}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                        <th className="py-4 px-6">Mã Giao dịch</th>
                        <th className="py-4 px-6">SKU Sản phẩm</th>
                        <th className="py-4 px-6">Tên sản phẩm</th>
                        <th className="py-4 px-6">Phân khúc</th>
                        <th className="py-4 px-6 text-right">Giá Vốn</th>
                        <th className="py-4 px-6 text-right">Bán thực tế</th>
                        <th className="py-4 px-6">Ngày Giao dịch</th>
                        <th className="py-4 px-6">Thành Nhân Khách Hàng</th>
                        <th className="py-4 px-6">Ghi chú giao dịch</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-12 text-center text-slate-400">
                            Chưa có giao dịch bán hàng nào được ghi nhận trong Tab {salesTabName} của tháng này.
                          </td>
                        </tr>
                      ) : (
                        transactions.map((tx) => (
                          <tr key={tx.txId} className="hover:bg-slate-50/50">
                            <td className="py-3 px-6 font-mono font-bold text-slate-800">{tx.txId}</td>
                            <td className="py-3 px-6 font-mono text-emerald-800 font-bold">{tx.sku}</td>
                            <td className="py-3 px-6 font-medium text-slate-800 truncate max-w-xs">{tx.name}</td>
                            <td className="py-3 px-6">
                              <span className="font-semibold text-slate-600">{tx.breed}</span> - <span className="text-slate-500 italic">{tx.color}</span>
                            </td>
                            <td className="py-3 px-6 text-right font-mono text-slate-500">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(tx.costPrice)}</td>
                            <td className="py-3 px-6 text-right font-mono font-bold text-emerald-800">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(tx.salePrice)}</td>
                            <td className="py-3 px-6 font-mono text-slate-550">{tx.date}</td>
                            <td className="py-3 px-6">
                              <span className="font-bold block text-slate-800">{tx.buyerName}</span>
                              <span className="text-[10px] text-slate-400 font-mono block">{tx.buyerPhone}</span>
                            </td>
                            <td className="py-3 px-6 text-slate-500 italic max-w-sm truncate">{tx.notes || '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 5. Add / Edit Product Modals Drawer */}
      <ProductForm 
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSaveProduct}
        editingProduct={editingProduct}
        existingSkus={existingSkus}
      />

      {/* 6. Record transaction Sale Drawer */}
      <TransactionForm 
        isOpen={isTxOpen}
        onClose={() => {
          setIsTxOpen(false);
          setSellingProduct(null);
        }}
        onSubmit={handleRecordTransaction}
        product={sellingProduct}
      />

      {/* Loading global spinner overlay for long updates */}
      {loading && products.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 text-white shadow-xl px-5 py-3 rounded-2xl flex items-center gap-3 border border-emerald-500/25">
          <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin shrink-0"></div>
          <span className="text-[11px] font-semibold tracking-wider font-sans ml-1">ĐANG ĐỒNG BỘ GOOGLE SHEETS...</span>
        </div>
      )}

    </div>
  );
}
