/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Gem, ArrowRight, ShieldCheck, Database } from 'lucide-react';
import { googleSignIn } from '../firebase';

interface LoginScreenProps {
  onLoginSuccess: (user: any, token: string) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        onLoginSuccess(result.user, result.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      setError('Đăng nhập thất bại. Vui lòng thử lại hoặc cấp quyền pop-up cho trình duyệt.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-emerald-shimmer flex flex-col justify-center items-center p-6 text-white relative overflow-hidden font-sans">
      
      {/* Decorative luxury circles */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg bg-emerald-950/45 backdrop-blur-md rounded-3xl p-8 border border-emerald-500/20 shadow-2xl relative"
      >
        {/* Shimmer Gold Line at the top of the box */}
        <div className="absolute top-0 left-10 right-10 h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>

        {/* Brand Logo & Title */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative mb-4">
            <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-md animate-pulse"></div>
            <div className="w-20 h-20 rounded-full border border-amber-500/40 bg-gradient-to-br from-emerald-950 to-emerald-900 flex items-center justify-center relative">
              <Gem className="w-10 h-10 text-amber-500/90 animate-bounce" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-amber-400" />
          </div>

          <h1 className="font-display text-3xl font-bold tracking-wider text-amber-500">
            CaiShen
          </h1>
          <p className="text-emerald-300 text-sm mt-1 uppercase tracking-widest font-medium">
            Hệ Thống Quản Lý Bảo Vật Cẩm Thạch
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="space-y-4 mb-8">
          <div className="flex gap-4 items-start p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/5 hover:border-emerald-500/10 transition-all">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-400/90 text-sm">Bảo mật Firebase v12</h3>
              <p className="text-emerald-100/70 text-xs mt-0.5">Xác thực chính chủ thông qua tài khoản Google OAuth an toàn tuyệt đối.</p>
            </div>
          </div>

          <div className="flex gap-4 items-start p-3 rounded-xl bg-emerald-900/20 border border-emerald-500/5 hover:border-emerald-500/10 transition-all">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-400/90 text-sm">Kết nối Google Sheets API v4</h3>
              <p className="text-emerald-100/70 text-xs mt-0.5">Đọc và ghi trực tiếp lên trang tính của bạn. Không lưu trữ trung gian, dữ liệu là của bạn.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs leading-relaxed text-center">
            {error}
          </div>
        )}

        {/* Main GSI Google Sign-in Sign-On button */}
        <div className="flex flex-col items-center">
          <button 
            id="gsi-login-btn"
            disabled={loading}
            onClick={handleSignIn}
            className="w-full relative flex items-center justify-center gap-3 bg-gradient-to-r from-amber-600 to-amber-500 active:scale-98 hover:from-amber-500 hover:to-amber-400 text-emerald-950 font-bold py-3.5 px-6 rounded-2xl shadow-lg hover:shadow-xl transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-emerald-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                {/* Custom Google Vector Logo */}
                <svg className="w-5 h-5" viewBox="0 0 48 48">
                  <path fill="#0F291E" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#0F291E" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#0F291E" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#0F291E" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                </svg>
                <span className="font-sans font-semibold tracking-wide">Đăng nhập tài khoản Google</span>
              </>
            )}
          </button>
          
          <p className="text-[10px] text-emerald-400/60 mt-4 text-center">
            Bằng việc tiếp tục, bạn cho phép ứng dụng khởi tạo & đồng bộ bảng tính lên Google Sheets cá nhân.
          </p>
        </div>
      </motion.div>

      {/* Footer copyright */}
      <div className="absolute bottom-6 text-center text-xs text-emerald-500/60 font-mono tracking-widest uppercase">
        © 2026 CaiShen CO. LTD • PRESTIGE & EXCELLENCE
      </div>
    </div>
  );
}
