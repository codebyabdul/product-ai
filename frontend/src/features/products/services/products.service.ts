import { Product, Category, Tag } from "../types";
import { apiClient, IS_MOCK_FALLBACK_ENABLED } from "@/lib/api/client";

export const MOCK_CATEGORIES: Category[] = [
  { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers", product_count: 5 },
  { id: "cat-audio", name: "Audio & Headphones", slug: "audio-headphones", product_count: 4 },
  { id: "cat-displays", name: "Monitors & Displays", slug: "monitors-displays", product_count: 3 },
  { id: "cat-accessories", name: "Peripherals & Desk", slug: "peripherals-desk", product_count: 3 },
];

export const MOCK_TAGS: Tag[] = [
  { id: "tag-dev", name: "Developer Choice", usage_count: 4 },
  { id: "tag-light", name: "Lightweight", usage_count: 3 },
  { id: "tag-anc", name: "Noise Cancelling", usage_count: 3 },
  { id: "tag-usb-c", name: "USB-C", usage_count: 6 },
  { id: "tag-4k", name: "4K Resolution", usage_count: 2 },
  { id: "tag-wireless", name: "Wireless", usage_count: 5 },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod-macbook-pro-14",
    sku: "MBP14-M3P-18",
    slug: "macbook-pro-14-m3-pro",
    name: "MacBook Pro 14\" (M3 Pro, 18GB, 512GB)",
    brand: { id: "br-apple", name: "Apple" },
    category: { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers" },
    tags: ["Developer Choice", "Lightweight", "USB-C"],
    short_description: "Powerhouse pro laptop with Apple M3 Pro chip and Liquid Retina XDR display.",
    description: "The 14-inch MacBook Pro with M3 Pro chip delivers extreme performance for coding, compiling, Docker containers, and creative workflows with up to 18 hours of battery life.",
    price: { amount: 1999, currency: "USD", original_amount: 1999 },
    images: [
      {
        id: "img-mbp-1",
        url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80",
        alt: "MacBook Pro 14 front angle",
        is_primary: true,
      },
    ],
    specifications: {
      Processor: "Apple M3 Pro (11-core CPU, 14-core GPU)",
      RAM: "18GB Unified Memory",
      Storage: "512GB NVMe SSD",
      Display: "14.2\" Liquid Retina XDR (3024x1964), 120Hz ProMotion",
      Weight: "3.5 lbs (1.61 kg)",
      Battery: "Up to 18 hours",
    },
    attributes: {
      Color: "Space Black",
      FormFactor: "Ultrabook",
      ReleaseYear: 2024,
    },
    availability: { in_stock: true, quantity: 42, status: "in_stock" },
    rating: { average: 4.9, count: 320 },
    product_url: "https://apple.com/macbook-pro",
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:00:00Z" },
    status: "active",
    metadata: { target_audience: "software engineers, designers, power users" },
    created_at: "2026-11-10T08:00:00Z",
    updated_at: "2026-11-25T14:30:00Z",
  },
  {
    id: "prod-thinkpad-x1-carbon",
    sku: "LEN-X1C-G12",
    slug: "thinkpad-x1-carbon-gen-12",
    name: "Lenovo ThinkPad X1 Carbon Gen 12",
    brand: { id: "br-lenovo", name: "Lenovo" },
    category: { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers" },
    tags: ["Developer Choice", "Lightweight", "USB-C"],
    short_description: "Ultra-light business and Linux-friendly laptop with tactile ergonomic keyboard.",
    description: "Built for professionals on the move, featuring Intel Core Ultra processors with AI Boost, legendary ThinkPad keyboard durability, and a vibrant 2.8K OLED display option.",
    price: { amount: 1449, currency: "USD", original_amount: 1699, discount_percentage: 15 },
    images: [
      {
        id: "img-x1-1",
        url: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&auto=format&fit=crop&q=80",
        alt: "ThinkPad X1 Carbon open view",
        is_primary: true,
      },
    ],
    specifications: {
      Processor: "Intel Core Ultra 7 155H",
      RAM: "32GB LPDDR5X",
      Storage: "1TB PCIe Gen4 SSD",
      Display: "14\" 2.8K (2880x1800) OLED 120Hz Anti-Glare",
      Weight: "2.42 lbs (1.09 kg)",
      Battery: "Up to 14 hours",
    },
    attributes: {
      Color: "Deep Black Carbon Fiber",
      FormFactor: "Ultrabook",
      OperatingSystem: "Windows 11 Pro / Fedora Certified",
    },
    availability: { in_stock: true, quantity: 18, status: "in_stock" },
    rating: { average: 4.7, count: 184 },
    product_url: "https://lenovo.com/thinkpad-x1-carbon",
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:05:00Z" },
    status: "active",
    metadata: { target_audience: "developers, traveling executives" },
    created_at: "2026-11-12T09:00:00Z",
    updated_at: "2026-11-26T11:20:00Z",
  },
  {
    id: "prod-dell-xps-13",
    sku: "DELL-XPS13-9340",
    slug: "dell-xps-13-plus",
    name: "Dell XPS 13 (Snapdragon X Elite, 16GB, 512GB)",
    brand: { id: "br-dell", name: "Dell" },
    category: { id: "cat-laptops", name: "Laptops & Computers", slug: "laptops-computers" },
    tags: ["Lightweight", "USB-C"],
    short_description: "Futuristic compact laptop with Qualcomm Snapdragon X Elite and insane battery life.",
    description: "The Dell XPS 13 delivers multi-day battery endurance, whisper-quiet fanless cooling on ARM architecture, and an edge-to-edge InfinityEdge glass touchpad design.",
    price: { amount: 999, currency: "USD", original_amount: 1199, discount_percentage: 17 },
    images: [
      {
        id: "img-xps-1",
        url: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80",
        alt: "Dell XPS 13 on wooden desk",
        is_primary: true,
      },
    ],
    specifications: {
      Processor: "Qualcomm Snapdragon X Elite (12-core, 45 TOPS NPU)",
      RAM: "16GB LPDDR5X",
      Storage: "512GB NVMe SSD",
      Display: "13.4\" FHD+ (1920x1200) 500 nits, 100% sRGB",
      Weight: "2.6 lbs (1.17 kg)",
      Battery: "Up to 22 hours",
    },
    attributes: {
      Color: "Platinum Silver",
      FormFactor: "Sub-notebook",
    },
    availability: { in_stock: true, quantity: 29, status: "in_stock" },
    rating: { average: 4.6, count: 96 },
    product_url: "https://dell.com/xps13",
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:10:00Z" },
    status: "active",
    metadata: { target_audience: "students, mobile workers, programmers under 1000" },
    created_at: "2026-11-14T11:00:00Z",
    updated_at: "2026-11-27T09:15:00Z",
  },
  {
    id: "prod-sony-wh1000xm5",
    sku: "SNY-WH1000XM5-BLK",
    slug: "sony-wh-1000xm5-wireless-headphones",
    name: "Sony WH-1000XM5 Noise-Cancelling Headphones",
    brand: { id: "br-sony", name: "Sony" },
    category: { id: "cat-audio", name: "Audio & Headphones", slug: "audio-headphones" },
    tags: ["Noise Cancelling", "Wireless", "USB-C"],
    short_description: "Industry-leading active noise cancellation with 2 processors and 8 microphones.",
    description: "Engineered to perfection with precision audio drivers, AI-driven speak-to-chat, multipoint pairing for dual devices, and 30-hour battery life with quick charge.",
    price: { amount: 399, currency: "USD", original_amount: 399 },
    images: [
      {
        id: "img-sony-1",
        url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        alt: "Sony WH-1000XM5 headphones resting",
        is_primary: true,
      },
    ],
    specifications: {
      Type: "Over-Ear Wireless",
      DriverSize: "30mm Precision Carbon Fiber",
      NoiseCancelling: "Dual QN1 + V1 Multi-Mic System",
      BatteryLife: "30 hours (ANC on), 40 hours (ANC off)",
      Connectivity: "Bluetooth 5.2, LDAC, 3.5mm Aux",
      Weight: "250 grams",
    },
    attributes: {
      Color: "Midnight Black",
      MicrophoneCount: 8,
    },
    availability: { in_stock: true, quantity: 65, status: "in_stock" },
    rating: { average: 4.8, count: 540 },
    product_url: "https://sony.com/headphones/wh1000xm5",
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:15:00Z" },
    status: "active",
    metadata: { audio_focus: "audiophile, office isolation, travel" },
    created_at: "2026-11-05T10:00:00Z",
    updated_at: "2026-11-27T16:00:00Z",
  },
  {
    id: "prod-bose-qc-ultra",
    sku: "BSE-QCULTRA-WHT",
    slug: "bose-quietcomfort-ultra-headphones",
    name: "Bose QuietComfort Ultra Wireless Headphones",
    brand: { id: "br-bose", name: "Bose" },
    category: { id: "cat-audio", name: "Audio & Headphones", slug: "audio-headphones" },
    tags: ["Noise Cancelling", "Wireless", "USB-C"],
    short_description: "Spatial audio with world-class noise cancellation and unmatched comfort.",
    description: "Featuring Bose Immersive Audio for acoustic realism, CustomTune technology that personalizes noise cancellation to your ear canal shape, and ultra-plush ear cushions.",
    price: { amount: 379, currency: "USD", original_amount: 429, discount_percentage: 12 },
    images: [
      {
        id: "img-bose-1",
        url: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80",
        alt: "Bose QuietComfort Ultra headphones",
        is_primary: true,
      },
    ],
    specifications: {
      Type: "Over-Ear Wireless",
      SpatialAudio: "Bose Immersive Audio 3D mode",
      BatteryLife: "24 hours (18 hours with Immersive Audio)",
      Connectivity: "Bluetooth 5.3, Snapdragon Sound, USB-C",
      Weight: "253 grams",
    },
    attributes: {
      Color: "White Smoke",
      FoldingMechanism: "Compact folding with hard case",
    },
    availability: { in_stock: true, quantity: 34, status: "in_stock" },
    rating: { average: 4.7, count: 289 },
    product_url: "https://bose.com/qc-ultra",
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:20:00Z" },
    status: "active",
    metadata: { audio_focus: "comfort, travel, spatial audio" },
    created_at: "2026-11-08T12:00:00Z",
    updated_at: "2026-11-25T13:40:00Z",
  },
  {
    id: "prod-dell-ultrasharp-32-4k",
    sku: "DELL-U3223QE",
    slug: "dell-ultrasharp-32-4k-usb-c-hub-monitor",
    name: "Dell UltraSharp 32\" 4K USB-C Hub Monitor (U3223QE)",
    brand: { id: "br-dell", name: "Dell" },
    category: { id: "cat-displays", name: "Monitors & Displays", slug: "monitors-displays" },
    tags: ["4K Resolution", "USB-C", "Developer Choice"],
    short_description: "Premier 4K IPS Black monitor with 90W USB-C PD hub and built-in KVM.",
    description: "Brilliant IPS Black panel technology with a 2000:1 contrast ratio, 98% DCI-P3 color gamut, integrated RJ45 Ethernet, and daisy chain capabilities for dual-screen developer desk setups.",
    price: { amount: 799, currency: "USD", original_amount: 929, discount_percentage: 14 },
    images: [
      {
        id: "img-u32-1",
        url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
        alt: "Dell 4K Monitor on modern desk",
        is_primary: true,
      },
    ],
    specifications: {
      ScreenSize: "31.5 inches",
      Resolution: "4K UHD (3840 x 2160) at 60Hz",
      PanelType: "IPS Black (2000:1 contrast ratio)",
      Ports: "USB-C (90W PD), DisplayPort 1.4, HDMI 2.0, RJ45 Ethernet, 5x USB-A 10Gbps",
      KVM: "Built-in Auto-KVM switch",
      StandAdjustments: "Height, Tilt, Swivel, Pivot 90°",
    },
    attributes: {
      Color: "Silver / Dark Grey",
      Aspect_Ratio: "16:9",
    },
    availability: { in_stock: true, quantity: 15, status: "in_stock" },
    rating: { average: 4.8, count: 175 },
    product_url: "https://dell.com/u3223qe",
    embedding: { status: "indexed", model: "text-embedding-3-small", indexed_at: "2026-11-20T10:25:00Z" },
    status: "active",
    metadata: { ideal_for: "home office, coding, color grading" },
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
              p.name.toLowerCase().includes(q) ||
              p.brand.name.toLowerCase().includes(q) ||
              p.short_description.toLowerCase().includes(q) ||
              p.tags.some((t) => t.toLowerCase().includes(q))
          );
        }
        if (params?.category && params.category !== "all") {
          filtered = filtered.filter((p) => p.category.slug === params.category || p.category.id === params.category);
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
          slug: product.slug || (product.name ? product.name.toLowerCase().replace(/\s+/g, "-") : "new-product"),
          updated_at: new Date().toISOString(),
        } as Product;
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
