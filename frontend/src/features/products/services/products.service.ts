import { Product, Category, Tag } from "../types";
import { apiClient, IS_MOCK_FALLBACK_ENABLED } from "@/lib/api/client";

export const MOCK_CATEGORIES: Category[] = [
  { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers", product_count: 5 },
  { id: "cat-audio", name: "Audio & Headphones", slug: "audio-headphones", product_count: 4 },
  { id: "cat-displays", name: "Monitors & Displays", slug: "monitors-displays", product_count: 3 },
  { id: "cat-accessories", name: "Peripherals & Desk", slug: "peripherals-desk", product_count: 3 },
];

export const MOCK_TAGS: Tag[] = [
  { id: "tag-dev", name: "Developer Choice", slug: "developer-choice", usage_count: 4 },
  { id: "tag-light", name: "Lightweight", slug: "lightweight", usage_count: 3 },
  { id: "tag-anc", name: "Noise Cancelling", slug: "noise-cancelling", usage_count: 3 },
  { id: "tag-usb-c", name: "USB-C", slug: "usb-c", usage_count: 6 },
  { id: "tag-4k", name: "4K Resolution", slug: "4k-resolution", usage_count: 2 },
  { id: "tag-wireless", name: "Wireless", slug: "wireless", usage_count: 5 },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-macbook-pro-14",
    sku: "MBP14-M3P-18",
    slug: "macbook-pro-14-m3-pro",
    title: "MacBook Pro 14\" (M3 Pro, 18GB, 512GB)",
    brand: "Apple",
    category_id: "cat-laptops",
    category: { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers" },
    tags: [
      { id: "tag-dev", name: "Developer Choice", slug: "developer-choice" },
      { id: "tag-light", name: "Lightweight", slug: "lightweight" },
      { id: "tag-usb-c", name: "USB-C", slug: "usb-c" },
    ],
    description: "The 14-inch MacBook Pro with M3 Pro chip delivers extreme performance for coding, compiling, Docker containers, and creative workflows with up to 18 hours of battery life.",
    price: 1999,
    currency: "USD",
    inventory: 42,
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
    ],
    attributes: {
      Processor: "Apple M3 Pro (11-core CPU, 14-core GPU)",
      RAM: "18GB Unified Memory",
      Storage: "512GB NVMe SSD",
      Display: "14.2\" Liquid Retina XDR, 120Hz ProMotion",
      Weight: "3.5 lbs (1.61 kg)",
      Battery: "Up to 18 hours",
      Color: "Space Black",
    },
    rating: { average: 4.9, count: 320 },
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:00:00Z" },
    status: "active",
    created_at: "2026-11-10T08:00:00Z",
    updated_at: "2026-11-25T14:30:00Z",
  },
  {
    id: "prod-thinkpad-x1-carbon",
    sku: "LEN-X1C-G12",
    slug: "thinkpad-x1-carbon-gen-12",
    title: "Lenovo ThinkPad X1 Carbon Gen 12",
    brand: "Lenovo",
    category_id: "cat-laptops",
    category: { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers" },
    tags: [
      { id: "tag-dev", name: "Developer Choice", slug: "developer-choice" },
      { id: "tag-light", name: "Lightweight", slug: "lightweight" },
      { id: "tag-usb-c", name: "USB-C", slug: "usb-c" },
    ],
    description: "Built for professionals on the move, featuring Intel Core Ultra processors with AI Boost, legendary ThinkPad keyboard durability, and a vibrant 2.8K OLED display option.",
    price: 1449,
    currency: "USD",
    inventory: 18,
    images: [
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80",
    ],
    attributes: {
      Processor: "Intel Core Ultra 7 155H",
      RAM: "32GB LPDDR5X",
      Storage: "1TB PCIe Gen4 SSD",
      Display: "14\" 2.8K OLED 120Hz Anti-Glare",
      Weight: "2.42 lbs (1.09 kg)",
      Battery: "Up to 14 hours",
      Color: "Deep Black Carbon",
    },
    rating: { average: 4.7, count: 184 },
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:05:00Z" },
    status: "active",
    created_at: "2026-11-12T09:00:00Z",
    updated_at: "2026-11-26T11:20:00Z",
  },
  {
    id: "prod-dell-xps-13",
    sku: "DELL-XPS13-9340",
    slug: "dell-xps-13-plus",
    title: "Dell XPS 13 (Snapdragon X Elite, 16GB, 512GB)",
    brand: "Dell",
    category_id: "cat-laptops",
    category: { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers" },
    tags: [
      { id: "tag-light", name: "Lightweight", slug: "lightweight" },
      { id: "tag-usb-c", name: "USB-C", slug: "usb-c" },
    ],
    description: "The Dell XPS 13 delivers multi-day battery endurance, whisper-quiet fanless cooling on ARM architecture, and an edge-to-edge InfinityEdge glass touchpad design.",
    price: 999,
    currency: "USD",
    inventory: 29,
    images: [
      "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80",
    ],
    attributes: {
      Processor: "Qualcomm Snapdragon X Elite (12-core)",
      RAM: "16GB LPDDR5X",
      Storage: "512GB NVMe SSD",
      Display: "13.4\" FHD+ 500 nits, 100% sRGB",
      Weight: "2.6 lbs (1.17 kg)",
      Battery: "Up to 22 hours",
      Color: "Platinum Silver",
    },
    rating: { average: 4.6, count: 96 },
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:10:00Z" },
    status: "active",
    created_at: "2026-11-14T11:00:00Z",
    updated_at: "2026-11-27T09:15:00Z",
  },
  {
    id: "prod-sony-wh1000xm5",
    sku: "SNY-WH1000XM5-BLK",
    slug: "sony-wh-1000xm5-wireless-headphones",
    title: "Sony WH-1000XM5 Noise-Cancelling Headphones",
    brand: "Sony",
    category_id: "cat-audio",
    category: { id: "cat-audio", name: "Audio & Headphones", slug: "audio-headphones" },
    tags: [
      { id: "tag-anc", name: "Noise Cancelling", slug: "noise-cancelling" },
      { id: "tag-wireless", name: "Wireless", slug: "wireless" },
      { id: "tag-usb-c", name: "USB-C", slug: "usb-c" },
    ],
    description: "Industry-leading active noise cancellation with 2 processors and 8 microphones. Precision audio drivers, AI-driven speak-to-chat, and 30-hour battery life.",
    price: 399,
    currency: "USD",
    inventory: 65,
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    ],
    attributes: {
      Type: "Over-Ear Wireless",
      DriverSize: "30mm Precision Carbon Fiber",
      NoiseCancelling: "Dual QN1 + V1 Multi-Mic System",
      BatteryLife: "30 hours (ANC on)",
      Connectivity: "Bluetooth 5.2, LDAC, 3.5mm Aux",
      Weight: "250 grams",
      Color: "Midnight Black",
    },
    rating: { average: 4.8, count: 540 },
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:15:00Z" },
    status: "active",
    created_at: "2026-11-05T10:00:00Z",
    updated_at: "2026-11-27T16:00:00Z",
  },
  {
    id: "prod-bose-qc-ultra",
    sku: "BSE-QCULTRA-WHT",
    slug: "bose-quietcomfort-ultra-headphones",
    title: "Bose QuietComfort Ultra Wireless Headphones",
    brand: "Bose",
    category_id: "cat-audio",
    category: { id: "cat-audio", name: "Audio & Headphones", slug: "audio-headphones" },
    tags: [
      { id: "tag-anc", name: "Noise Cancelling", slug: "noise-cancelling" },
      { id: "tag-wireless", name: "Wireless", slug: "wireless" },
      { id: "tag-usb-c", name: "USB-C", slug: "usb-c" },
    ],
    description: "Featuring Bose Immersive Audio for acoustic realism, CustomTune technology that personalizes noise cancellation to your ear shape, and ultra-plush cushions.",
    price: 379,
    currency: "USD",
    inventory: 34,
    images: [
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
    ],
    attributes: {
      Type: "Over-Ear Wireless",
      SpatialAudio: "Bose Immersive Audio 3D mode",
      BatteryLife: "24 hours",
      Connectivity: "Bluetooth 5.3, Snapdragon Sound",
      Weight: "253 grams",
      Color: "White Smoke",
    },
    rating: { average: 4.7, count: 289 },
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:20:00Z" },
    status: "active",
    created_at: "2026-11-08T12:00:00Z",
    updated_at: "2026-11-25T13:40:00Z",
  },
  {
    id: "prod-dell-ultrasharp-32-4k",
    sku: "DELL-U3223QE",
    slug: "dell-ultrasharp-32-4k-usb-c-hub-monitor",
    title: "Dell UltraSharp 32\" 4K USB-C Hub Monitor (U3223QE)",
    brand: "Dell",
    category_id: "cat-displays",
    category: { id: "cat-displays", name: "Monitors & Displays", slug: "monitors-displays" },
    tags: [
      { id: "tag-4k", name: "4K Resolution", slug: "4k-resolution" },
      { id: "tag-usb-c", name: "USB-C", slug: "usb-c" },
      { id: "tag-dev", name: "Developer Choice", slug: "developer-choice" },
    ],
    description: "Brilliant IPS Black panel technology with a 2000:1 contrast ratio, 98% DCI-P3 color gamut, integrated RJ45 Ethernet, and daisy chain capabilities for dual-screen developer desk setups.",
    price: 799,
    currency: "USD",
    inventory: 15,
    images: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    ],
    attributes: {
      ScreenSize: "31.5 inches",
      Resolution: "4K UHD (3840 x 2160) at 60Hz",
      PanelType: "IPS Black (2000:1 contrast ratio)",
      Ports: "USB-C (90W PD), DisplayPort 1.4, HDMI 2.0, RJ45",
      KVM: "Built-in Auto-KVM switch",
      Color: "Silver / Dark Grey",
    },
    rating: { average: 4.8, count: 175 },
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:25:00Z" },
    status: "active",
    created_at: "2026-11-02T14:00:00Z",
    updated_at: "2026-11-27T10:10:00Z",
  },
];

export const productsService = {
  async getProducts(params?: {
    search?: string;
    category?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ items: Product[]; total: number }> {
    try {
      const response = await apiClient.get("/api/v1/products", { params });
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        let filtered = [...MOCK_PRODUCTS];
        if (params?.search) {
          const q = params.search.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              (p.brand && p.brand.toLowerCase().includes(q)) ||
              p.description.toLowerCase().includes(q) ||
              p.tags?.some((t) => t.name.toLowerCase().includes(q))
          );
        }
        if (params?.category && params.category !== "all") {
          filtered = filtered.filter(
            (p) => p.category?.slug === params.category || p.category_id === params.category || p.category?.id === params.category
          );
        }
        if (params?.status && params.status !== "all") {
          filtered = filtered.filter((p) => p.status === params.status);
        }
        return { items: filtered, total: filtered.length };
      }
      throw error;
    }
  },

  async getProductById(productId: string): Promise<Product> {
    try {
      const response = await apiClient.get(`/api/v1/products/${productId}`);
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        const found = MOCK_PRODUCTS.find((p) => p.id === productId || p.slug === productId);
        if (found) return found;
      }
      throw error;
    }
  },

  async getCategories(): Promise<Category[]> {
    try {
      const response = await apiClient.get("/api/v1/categories");
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        return MOCK_CATEGORIES;
      }
      throw error;
    }
  },

  async getTags(): Promise<Tag[]> {
    try {
      const response = await apiClient.get("/api/v1/tags");
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        return MOCK_TAGS;
      }
      throw error;
    }
  },

  async saveProduct(product: Partial<Product>): Promise<Product> {
    try {
      if (product.id) {
        const response = await apiClient.patch(`/api/v1/products/${product.id}`, product);
        return response.data;
      }
      const response = await apiClient.post("/api/v1/products", product);
      return response.data;
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        const updated: Product = {
          ...MOCK_PRODUCTS[0],
          ...product,
          id: product.id || `prod-${Date.now()}`,
          title: product.title || "New Product",
          slug: product.slug || (product.title ? product.title.toLowerCase().replace(/\s+/g, "-") : "new-product"),
          price: product.price ?? 999,
          currency: product.currency || "USD",
          inventory: product.inventory ?? 10,
          images: product.images || ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800"],
          status: product.status || "active",
          updated_at: new Date().toISOString(),
        };
        return updated;
      }
      throw error;
    }
  },

  async deleteProduct(productId: string): Promise<void> {
    try {
      await apiClient.delete(`/api/v1/products/${productId}`);
    } catch (error) {
      if (IS_MOCK_FALLBACK_ENABLED) {
        return;
      }
      throw error;
    }
  },
};
