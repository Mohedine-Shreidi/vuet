export interface User {
    id: string;
    email: string;
    fullName: string;
    createdAt?: string;
}

export interface AuthResponse {
    accessToken: string;
    user: User;
}

export interface Product {
    id: string;
    slug: string;
    brand: string;
    model: string;
    socket: string;
    cores: number;
    threads: number;
    baseClockGHz: number;
    boostClockGHz: number;
    tdpWatts: number;
    benchmarkScore: number;
    priceUSD: number;
    stock: number;
    category: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProductCreatePayload {
    slug?: string;
    brand: string;
    model: string;
    socket: string;
    cores: number;
    threads: number;
    baseClockGHz: number;
    boostClockGHz: number;
    tdpWatts: number;
    benchmarkScore: number;
    priceUSD: number;
    stock: number;
    category: string;
}

export type ProductUpdatePayload = Partial<ProductCreatePayload>;

export interface ProductListResponse {
    items: Product[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ProductListQuery {
    search?: string;
    brand?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
    sort?: 'price-asc' | 'price-desc' | 'score-desc';
}

export interface CartItem {
    productId: string;
    slug: string;
    model: string;
    brand: string;
    quantity: number;
    unitPriceUSD: number;
    lineTotalUSD: number;
    stock: number;
}

export interface CartResponse {
    id: string | null;
    items: CartItem[];
    itemCount: number;
    totalUSD: number;
}

export interface OrderItemSummary {
    productId: string;
    slug: string;
    brand: string;
    model: string;
    quantity: number;
    unitPriceUSD: number;
    lineTotalUSD: number;
}

export interface OrderSummary {
    id: string;
    status: string;
    createdAt: string;
    totalUSD: number;
    items: OrderItemSummary[];
}
