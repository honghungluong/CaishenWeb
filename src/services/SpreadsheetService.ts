/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { JadeProduct, JadeBreed, JadeColor, JadeStatus, JadeCertification } from '../types';

/**
 * Service to interact directly with the Google Sheets API v4 using client-side OAuth tokens.
 */
export class SpreadsheetService {
  private static BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

  /**
   * Helper to fetch options with OAuth token
   */
  private static getHeaders(accessToken: string) {
    return {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Auto-create a brand new Google Sheets file under the user's Google Drive.
   * Initializes it with Inventory for current year and Sales/Transactions for current month.
   */
  public static async createJadeSpreadsheet(accessToken: string): Promise<string> {
    const currentYear = new Date().getFullYear();
    const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
    
    const inventoryTabName = `Kho_Hàng_${currentYear}`;
    const transactionTabName = `Giao_Dịch_${currentMonth}_${currentYear}`;

    try {
      const response = await fetch(this.BASE_URL, {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({
          properties: {
            title: 'Hệ thống Quản lý Kho Ngọc Phỉ Thúy (Cẩm Thạch)',
          },
          sheets: [
            { properties: { title: inventoryTabName } },
            { properties: { title: transactionTabName } }
          ],
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Không thể khởi tạo Google Sheet. Mã lỗi: ${response.status} - ${errText}`);
      }

      const data = await response.json();
      const spreadsheetId = data.spreadsheetId;

      // Seed default headers and starting high-end sample data
      await this.initializeSpreadsheetHeaders(accessToken, spreadsheetId, inventoryTabName, transactionTabName);
      
      return spreadsheetId;
    } catch (error) {
      console.error('Lỗi khi tạo Google Sheet:', error);
      throw error;
    }
  }

  /**
   * Initialize tables with proper high-luxury initial sample data
   */
  private static async initializeSpreadsheetHeaders(
    accessToken: string,
    spreadsheetId: string,
    inventoryTab: string,
    transactionTab: string
  ): Promise<void> {
    const headersInventory = [
      'SKU', 'Tên sản phẩm', 'Chủng ngọc', 'Sắc ngọc', 'Thủy đầu (1-10)', 
      'Trọng lượng (g/ct)', 'Kích thước (mm)', 'Kiểm định', 'Mã chứng thư', 
      'Giá vốn (VNĐ)', 'Giá bán (VNĐ)', 'Trạng thái', 'Ghi chú tạp chất', 'Cập nhật'
    ];

    const sampleInventoryRows = [
      [
        'PT-5051', 'Vòng tay Phỉ Thúy Lão Khanh Chủng - Lục Bảo Hoàng Đế', 'Lão Khanh Chủng', 'Đế Vương Lục', '9',
        '56.8', '58.5 x 12.2 x 8.0', 'Đã kiểm định', 'GIA-983192',
        '280000000', '420000000', 'Đang trưng bày', 'Bông tuyết trắng li ti cực mịn, ngọc già mật độ cao', new Date().toISOString()
      ],
      [
        'PT-3042', 'Mặt Phật Bản Mệnh Băng Chủng Lavender', 'Băng Chủng', 'Tử La Lan', '8',
        '18.5', '45.0 x 28.0 x 6.5', 'Đã kiểm định', 'VGC-821931',
        '75000000', '118000000', 'Trong kho', 'Sắc tím nhạt đều màu, không rạn nứt, trong suốt tự nhiên', new Date().toISOString()
      ],
      [
        'PT-8093', 'Nhẫn Phỉ Thúy Kính Chủng Bạch Ngọc Mỡ Cừu', 'Kính Chủng', 'Bạch Ngọc', '10',
        '4.5', '14.0 x 14.0 x 5.2', 'Đã kiểm định', 'GIA-129312',
        '90000000', '150000000', 'Trong kho', 'Như giọt sương tinh khiết, thủy đầu tuyệt vời, bóng loáng', new Date().toISOString()
      ],
      [
        'PT-2021', 'Kiềng bản tròn Nhu Chủng Dương Lục', 'Nhu Chủng', 'Dương Lục', '5',
        '62.1', '59.0 x 14.0 x 9.0', 'Đã kiểm định', 'GIC-110293',
        '32000000', '52000000', 'Đã bán', 'Xanh mướt, bông ngọc mây khói đặc trưng cực kỳ sang trọng', new Date().toISOString()
      ],
      [
        'PT-4045', 'Thiềm Thừ Chiêu Tài Hồng Phỉ Cựu Khai', 'Đậu Chủng', 'Hồng Phỉ', '3',
        '125.0', '72.0 x 48.0 x 38.0', 'Chưa kiểm định', '-',
        '15000000', '25000000', 'Đang trưng bày', 'Khắc tay tinh xảo, màu vàng hồng tự nhiên phong thủy bát cát', new Date().toISOString()
      ]
    ];

    const headersTransactions = [
      'Mã giao dịch', 'Mã sản phẩm (SKU)', 'Tên sản phẩm', 'Chủng ngọc', 'Sắc ngọc',
      'Giá vốn (VNĐ)', 'Giá bán thực tế (VNĐ)', 'Ngày giao dịch', 'Tên khách hàng', 'Số điện thoại', 'Ghi chú'
    ];

    const sampleTransactionRows = [
      [
        'TX-10021', 'PT-2021', 'Kiềng bản tròn Nhu Chủng Dương Lục', 'Nhu Chủng', 'Dương Lục',
        '32000000', '52000000', new Date().toISOString().split('T')[0], 'Phu nhân Nguyễn Hồng Hạnh', '0912345678', 'Khách VIP, tặng hộp lụa mạ vàng'
      ]
    ];

    try {
      // 1. Write Inventory headers & sample data
      await this.writeRange(accessToken, spreadsheetId, `${inventoryTab}!A1`, [headersInventory, ...sampleInventoryRows]);
      
      // 2. Write Transaction headers & sample data
      await this.writeRange(accessToken, spreadsheetId, `${transactionTab}!A1`, [headersTransactions, ...sampleTransactionRows]);
    } catch (e) {
      console.error('Lỗi khi thiết lập dữ liệu mẫu:', e);
    }
  }

  /**
   * Write data values to a specific range in a spreadsheet
   */
  private static async writeRange(
    accessToken: string,
    spreadsheetId: string,
    range: string,
    values: any[][]
  ): Promise<void> {
    const url = `${this.BASE_URL}/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: this.getHeaders(accessToken),
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Write API error: ${response.status} - ${errText}`);
    }
  }

  /**
   * Fetch list of available tabs (sheets) in the spreadsheet
   */
  public static async getSpreadsheetTabs(accessToken: string, spreadsheetId: string): Promise<string[]> {
    const url = `${this.BASE_URL}/${spreadsheetId}?fields=sheets(properties(title))`;
    const response = await fetch(url, {
      headers: this.getHeaders(accessToken),
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Spreadsheet ID không tồn tại hoặc đã bị xóa.');
      }
      const errText = await response.text();
      throw new Error(`Không thể kết nối đến Google Sheet này. Hãy chắc chắn ID chính xác và bạn có quyền truy cập.`);
    }

    const data = await response.json();
    return data.sheets.map((s: any) => s.properties.title as string);
  }

  /**
   * Assures that a Tab exists. If it doesn't, dynamically create it and append appropriate headers.
   */
  public static async ensureTabExists(
    accessToken: string,
    spreadsheetId: string,
    tabName: string,
    tabType: 'inventory' | 'sales'
  ): Promise<void> {
    try {
      const existingTabs = await this.getSpreadsheetTabs(accessToken, spreadsheetId);
      if (existingTabs.includes(tabName)) {
        return; // Already exists
      }

      // Add a new tab using batchUpdate API
      const response = await fetch(`${this.BASE_URL}/${spreadsheetId}:batchUpdate`, {
        method: 'POST',
        headers: this.getHeaders(accessToken),
        body: JSON.stringify({
          requests: [
            {
              addSheet: {
                properties: {
                  title: tabName,
                },
              },
            },
          ],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create sheet tab dynamically.');
      }

      // Initialize headers based on tab type
      const headers = tabType === 'inventory' 
        ? [
            'SKU', 'Tên sản phẩm', 'Chủng ngọc', 'Sắc ngọc', 'Thủy đầu (1-10)', 
            'Trọng lượng (g/ct)', 'Kích thước (mm)', 'Kiểm định', 'Mã chứng thư', 
            'Giá vốn (VNĐ)', 'Giá bán (VNĐ)', 'Trạng thái', 'Ghi chú tạp chất', 'Cập nhật'
          ]
        : [
            'Mã giao dịch', 'Mã sản phẩm (SKU)', 'Tên sản phẩm', 'Chủng ngọc', 'Sắc ngọc',
            'Giá vốn (VNĐ)', 'Giá bán thực tế (VNĐ)', 'Ngày giao dịch', 'Tên khách hàng', 'Số điện thoại', 'Ghi chú'
          ];

      await this.writeRange(accessToken, spreadsheetId, `${tabName}!A1`, [headers]);
    } catch (error) {
      console.error(`Lỗi tự tạo Tab ${tabName}:`, error);
      throw error;
    }
  }

  /**
   * Read all product inventories from a specific year's dynamic tab
   */
  public static async loadInventoryFromTab(
    accessToken: string,
    spreadsheetId: string,
    tabName: string
  ): Promise<JadeProduct[]> {
    const url = `${this.BASE_URL}/${spreadsheetId}/values/${encodeURIComponent(tabName)}!A1:N500`;
    
    try {
      const response = await fetch(url, {
        headers: this.getHeaders(accessToken),
      });

      if (!response.ok) {
        throw new Error(`Lỗi tải dữ liệu kho (${tabName}): ${response.status}`);
      }

      const data = await response.json();
      const rows: string[][] = data.values || [];
      if (rows.length <= 1) {
        return []; // No data except headers (or empty)
      }

      const products: JadeProduct[] = [];
      
      // Row 0 is the headers, loop from index 1
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0 || !row[0]) continue; // Skip blank lines

        products.push({
          sku: row[0] || '',
          name: row[1] || '',
          breed: (row[2] || 'Đậu Chủng') as JadeBreed,
          color: (row[3] || 'Bạch Ngọc') as JadeColor,
          waterLevel: Number(row[4]) || 1,
          weight: Number(row[5]) || 0,
          dimensions: row[6] || '-',
          certification: (row[7] || 'Chưa kiểm định') as JadeCertification,
          certId: row[8] || '-',
          costPrice: Number(row[9]) || 0,
          salePrice: Number(row[10]) || 0,
          status: (row[11] || 'Trong kho') as JadeStatus,
          notes: row[12] || '',
          updatedAt: row[13] || new Date().toISOString(),
        });
      }

      return products;
    } catch (error) {
      console.error(`Không thể đọc tab kho ${tabName}:`, error);
      throw error;
    }
  }

  /**
   * Append a new gemstone to the designated Inventory tab
   */
  public static async addNewProduct(
    accessToken: string,
    spreadsheetId: string,
    tabName: string,
    product: JadeProduct
  ): Promise<void> {
    const url = `${this.BASE_URL}/${spreadsheetId}/values/${encodeURIComponent(tabName)}!A:A:append?valueInputOption=USER_ENTERED`;
    
    const row = [
      product.sku,
      product.name,
      product.breed,
      product.color,
      String(product.waterLevel),
      String(product.weight),
      product.dimensions,
      product.certification,
      product.certId,
      String(product.costPrice),
      String(product.salePrice),
      product.status,
      product.notes,
      new Date().toISOString()
    ];

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(accessToken),
      body: JSON.stringify({
        range: `${tabName}!A:A`,
        majorDimension: 'ROWS',
        values: [row],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Không thể lưu sản phẩm mới lên Google Sheet: ${errText}`);
    }
  }

  /**
   * Update/Overwrite an existing product row dynamically based on their SKU.
   * Matches the SKU in column A, then overwrites that specific row.
   */
  public static async updateProduct(
    accessToken: string,
    spreadsheetId: string,
    tabName: string,
    product: JadeProduct
  ): Promise<void> {
    // 1. Fetch SKUs from column A to find the exact matching row index
    const fetchUrl = `${this.BASE_URL}/${spreadsheetId}/values/${encodeURIComponent(tabName)}!A1:A500`;
    const fetchRes = await fetch(fetchUrl, { headers: this.getHeaders(accessToken) });
    
    if (!fetchRes.ok) {
      throw new Error(`Tìm kiếm dòng SKU thất bại: Tải bảng thất bại.`);
    }

    const data = await fetchRes.json();
    const skus: string[][] = data.values || [];
    
    let targetRowIndex = -1;
    for (let i = 0; i < skus.length; i++) {
      if (skus[i] && skus[i][0] === product.sku) {
        targetRowIndex = i + 1; // Google Sheets is 1-indexed
        break;
      }
    }

    if (targetRowIndex === -1) {
      throw new Error(`Không tìm thấy SKU ${product.sku} tương ứng trong Tab ${tabName} để chỉnh sửa.`);
    }

    // 2. Put overwrite to the target row e.g. "Kho_Hàng_2026!A12:N12"
    const writeRangeStr = `${tabName}!A${targetRowIndex}:N${targetRowIndex}`;
    
    const row = [
      product.sku,
      product.name,
      product.breed,
      product.color,
      String(product.waterLevel),
      String(product.weight),
      product.dimensions,
      product.certification,
      product.certId,
      String(product.costPrice),
      String(product.salePrice),
      product.status,
      product.notes,
      new Date().toISOString()
    ];

    await this.writeRange(accessToken, spreadsheetId, writeRangeStr, [row]);
  }

  /**
   * Record a brand new sales transaction / ledger entry.
   * Also updates the product status to "Đã bán" inside the Inventory tab.
   */
  public static async recordTransaction(
    accessToken: string,
    spreadsheetId: string,
    salesTabName: string,
    inventoryTabName: string,
    product: JadeProduct,
    buyerName: string,
    buyerPhone: string,
    saleNotes: string,
    actualSalePrice: number
  ): Promise<void> {
    // 1. Verify and establish transaction tab
    await this.ensureTabExists(accessToken, spreadsheetId, salesTabName, 'sales');

    // 2. Load the products to find the inventory tab match, set product state to "Đã bán"
    const updatedProd: JadeProduct = {
      ...product,
      status: 'Đã bán',
      updatedAt: new Date().toISOString()
    };

    // 3. Update status in inventory
    await this.updateProduct(accessToken, spreadsheetId, inventoryTabName, updatedProd);

    // 4. Append Transaction ledger
    const txId = `TX-${Date.now().toString().slice(-6)}`;
    const txRow = [
      txId,
      product.sku,
      product.name,
      product.breed,
      product.color,
      String(product.costPrice),
      String(actualSalePrice),
      new Date().toISOString().split('T')[0],
      buyerName,
      buyerPhone,
      saleNotes
    ];

    const url = `${this.BASE_URL}/${spreadsheetId}/values/${encodeURIComponent(salesTabName)}!A:A:append?valueInputOption=USER_ENTERED`;
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(accessToken),
      body: JSON.stringify({
        range: `${salesTabName}!A:A`,
        majorDimension: 'ROWS',
        values: [txRow],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Đã lưu trạng thái 'Đã bán' nhưng không thể lưu Hóa đơn bán hàng: ${errText}`);
    }
  }

  /**
   * Load sales transaction history for dashboard analysis
   */
  public static async loadTransactionsFromTab(
    accessToken: string,
    spreadsheetId: string,
    tabName: string
  ): Promise<any[]> {
    const url = `${this.BASE_URL}/${spreadsheetId}/values/${encodeURIComponent(tabName)}!A1:K1000`;
    try {
      const response = await fetch(url, { headers: this.getHeaders(accessToken) });
      if (!response.ok) {
        // Tab might be non-existent or blank, return empty
        return [];
      }
      const data = await response.json();
      const rows = data.values || [];
      if (rows.length <= 1) return [];

      const transactions = [];
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0) continue;
        transactions.push({
          txId: row[0] || '',
          sku: row[1] || '',
          name: row[2] || '',
          breed: row[3] || '',
          color: row[4] || '',
          costPrice: Number(row[5]) || 0,
          salePrice: Number(row[6]) || 0,
          date: row[7] || '',
          buyerName: row[8] || '',
          buyerPhone: row[9] || '',
          notes: row[10] || ''
        });
      }
      return transactions;
    } catch {
      return []; // Return fallback safe list
    }
  }
}
