/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type JadeBreed = 'Kính Chủng' | 'Lão Khanh Chủng' | 'Băng Chủng' | 'Nhu Chủng' | 'Đậu Chủng';
export type JadeColor = 'Đế Vương Lục' | 'Dương Lục' | 'Tử La Lan' | 'Bạch Ngọc' | 'Hồng Phỉ';
export type JadeStatus = 'Trong kho' | 'Đang trưng bày' | 'Đã bán';
export type JadeCertification = 'Đã kiểm định' | 'Chưa kiểm định';

export interface JadeProduct {
  sku: string; // SKU code: Unique ID
  name: string; // Tên sản phẩm, mô tả kiểu dáng (e.g. Vòng tay Ngọc Bích, Mặt dây chuyền Phật Bản Mệnh...)
  breed: JadeBreed; // Chủng ngọc
  color: JadeColor; // Sắc ngọc
  waterLevel: number; // Thủy đầu (Độ trong: 1 - 10)
  weight: number; // Trọng lượng (weight in grams)
  dimensions: string; // Kích thước (e.g., "58 x 12 x 8 mm" or "L x W x H")
  certification: JadeCertification; // Tình trạng kiểm định
  certId: string; // Mã số chứng thư kiểm định
  costPrice: number; // Giá vốn (VNĐ)
  salePrice: number; // Giá bán niêm yết (VNĐ)
  status: JadeStatus; // Trạng thái hàng hóa
  notes: string; // Ghi chú tạp chất, bông ngọc, rạn nứt
  updatedAt?: string; // Thời gian cập nhật gần nhất
}

export interface SpreadsheetTab {
  title: string;
  type: 'inventory' | 'sales';
  year?: number;
  month?: number;
}

export interface InventoryStats {
  totalItems: number;
  totalCostPrice: number;
  totalSalePrice: number;
  inStockCount: number;
  exhibitingCount: number;
  soldCount: number;
  totalRevenue: number;
  certifiedPercentage: number;
  breedDistribution: Record<JadeBreed, number>;
  colorDistribution: Record<JadeColor, number>;
}
