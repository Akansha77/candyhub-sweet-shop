/**
 * CandyHub - Frontend API Client
 * Developed by: Anshu
 * Purpose: Centralized HTTP client for communicating with backend APIs
 * Handles authentication tokens and request/response processing
 */

// ==================== TYPE DEFINITIONS ====================

/**
 * Represents a candy/sweet product in the shop
 */
export interface CandyProduct {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  stock: number
  featured: boolean
  createdAt?: string
  updatedAt?: string
}

// Backward compatibility alias
export type Sweet = CandyProduct

/**
 * Represents an item within an order
 */
export interface CandyOrderItem {
  id: string
  sweetId: string
  quantity: number
  price: number
  sweet: CandyProduct
}

// Backward compatibility alias
export type OrderItem = CandyOrderItem

/**
 * Represents a customer order
 */
export interface CandyOrder {
  id: string
  userId: string
  total: number
  status: string
  createdAt: string
  items: CandyOrderItem[]
}

// Backward compatibility alias
export type Order = CandyOrder

// ==================== API CLIENT ====================

// Base URL for all API endpoints
const CANDYHUB_API_ENDPOINT = "/api"

// Storage key for persisting auth token
const AUTH_TOKEN_STORAGE_KEY = "candyhub_auth_token"

/**
 * CandyHubApiService - Singleton class for handling all API communications
 * Manages authentication state and provides typed methods for each endpoint
 */
class CandyHubApiService {
  private authToken: string | null = null

  /**
   * Updates the authentication token and persists to localStorage
   */
  setToken(token: string | null) {
    this.authToken = token
    if (token) {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    }
  }

  /**
   * Retrieves current auth token from memory or localStorage
   */
  getToken(): string | null {
    if (this.authToken) return this.authToken
    if (typeof window !== "undefined") {
      this.authToken = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
    }
    return this.authToken
  }

  /**
   * Generic HTTP request handler with automatic auth header injection
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const currentToken = this.getToken()
    const requestHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    }

    if (currentToken) {
      requestHeaders["Authorization"] = `Bearer ${currentToken}`
    }

    const apiResponse = await fetch(`${CANDYHUB_API_ENDPOINT}${endpoint}`, {
      ...options,
      headers: requestHeaders,
    })

    const responseData = await apiResponse.json()

    if (!apiResponse.ok) {
      throw new Error(responseData.error || "Request failed. Please try again.")
    }

    return responseData
  }

  // ==================== AUTH ENDPOINTS ====================

  /**
   * Register a new user account
   */
  async register(email: string, password: string, name: string) {
    return this.makeRequest<{
      message: string
      user: { id: string; email: string; name: string; role: string }
      token: string
    }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    })
  }

  /**
   * Authenticate user and get token
   */
  async login(email: string, password: string) {
    return this.makeRequest<{
      message: string
      user: { id: string; email: string; name: string; role: string }
      token: string
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  /**
   * Get currently authenticated user's profile
   */
  async getMe() {
    return this.makeRequest<{
      user: { id: string; email: string; name: string; role: string }
    }>("/auth/me")
  }

  // ==================== SWEET MANAGEMENT ====================

  /**
   * Fetch all available sweets from inventory
   */
  async getSweets() {
    return this.makeRequest<{
      sweets: CandyProduct[]
    }>("/sweets")
  }

  /**
   * Get details of a specific sweet by ID
   */
  async getSweet(sweetId: string) {
    return this.makeRequest<{
      sweet: CandyProduct
    }>(`/sweets/${sweetId}`)
  }

  /**
   * Search sweets with filters
   */
  async searchSweets(filters: {
    query?: string
    category?: string
    minPrice?: number
    maxPrice?: number
  }) {
    const queryParams = new URLSearchParams()
    if (filters.query) queryParams.set("q", filters.query)
    if (filters.category) queryParams.set("category", filters.category)
    if (filters.minPrice !== undefined) queryParams.set("minPrice", filters.minPrice.toString())
    if (filters.maxPrice !== undefined) queryParams.set("maxPrice", filters.maxPrice.toString())

    return this.makeRequest<{
      sweets: CandyProduct[]
      count: number
    }>(`/sweets/search?${queryParams.toString()}`)
  }

  /**
   * Add a new sweet to inventory (Admin only)
   */
  async createSweet(sweetData: Omit<CandyProduct, "id" | "createdAt" | "updatedAt">) {
    return this.makeRequest<{
      message: string
      sweet: CandyProduct
    }>("/sweets", {
      method: "POST",
      body: JSON.stringify(sweetData),
    })
  }

  /**
   * Update existing sweet details (Admin only)
   */
  async updateSweet(sweetId: string, updates: Partial<CandyProduct>) {
    return this.makeRequest<{
      message: string
      sweet: CandyProduct
    }>(`/sweets/${sweetId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  /**
   * Remove a sweet from inventory (Admin only)
   */
  async deleteSweet(sweetId: string) {
    return this.makeRequest<{
      message: string
    }>(`/sweets/${sweetId}`, {
      method: "DELETE",
    })
  }

  // ==================== INVENTORY MANAGEMENT ====================

  /**
   * Process customer purchase - reduces stock
   */
  async purchaseSweet(sweetId: string, qty: number = 1) {
    return this.makeRequest<{
      message: string
      sweet: CandyProduct
      purchased: number
      remainingStock: number
    }>(`/sweets/${sweetId}/purchase`, {
      method: "POST",
      body: JSON.stringify({ quantity: qty }),
    })
  }

  /**
   * Restock a sweet item (Admin only)
   */
  async restockSweet(sweetId: string, qty: number) {
    return this.makeRequest<{
      message: string
      sweet: CandyProduct
      added: number
      newStock: number
    }>(`/sweets/${sweetId}/restock`, {
      method: "POST",
      body: JSON.stringify({ quantity: qty }),
    })
  }

  // ==================== ORDER MANAGEMENT ====================

  /**
   * Get all orders for current user
   */
  async getOrders() {
    return this.makeRequest<{
      orders: CandyOrder[]
    }>("/orders")
  }

  /**
   * Create a new order from cart items
   */
  async createOrder(cartItems: { sweetId: string; quantity: number }[]) {
    return this.makeRequest<{
      message: string
      order: CandyOrder
    }>("/orders", {
      method: "POST",
      body: JSON.stringify({ items: cartItems }),
    })
  }
}

// Export singleton instance of API service
export const api = new CandyHubApiService()
