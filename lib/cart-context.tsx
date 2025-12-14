/**
 * CandyHub - Shopping Cart Context
 * Developed by: Anshu
 * Purpose: Global state management for shopping cart functionality
 * Uses React Context API with localStorage persistence
 */

"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { Sweet } from "./sweets-data"

// Storage key for cart persistence
const CART_STORAGE_KEY = "candyhub_shopping_cart"

/**
 * Represents an item in the shopping cart
 * Extends Sweet with quantity tracking
 */
interface MithaiCartItem extends Sweet {
  quantity: number
}

/**
 * Shape of the cart context value
 * Provides cart state and manipulation methods
 */
interface MithaiCartContextType {
  cart: MithaiCartItem[]
  addToCart: (sweet: Sweet) => void
  removeFromCart: (productId: string) => void
  updateQuantity: (productId: string, newQty: number) => void
  clearCart: () => void
  total: number
  itemCount: number
}

// Create context with undefined default (must be used within provider)
const MithaiCartContext = createContext<MithaiCartContextType | undefined>(undefined)

/**
 * CartProvider Component
 * Wraps application to provide cart functionality to all children
 * Handles cart state, localStorage sync, and cart operations
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<MithaiCartItem[]>([])

  // Load cart from localStorage on initial mount
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart))
      } catch (parseError) {
        console.error("Failed to parse saved cart:", parseError)
        localStorage.removeItem(CART_STORAGE_KEY)
      }
    }
  }, [])

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems))
  }, [cartItems])

  /**
   * Add a sweet to cart or increment quantity if already exists
   * @param sweet - Product to add
   */
  const addToCart = (sweet: Sweet) => {
    setCartItems((currentCart) => {
      const existingItem = currentCart.find((item) => item.id === sweet.id)
      if (existingItem) {
        // Increment quantity for existing item
        return currentCart.map((item) => 
          item.id === sweet.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        )
      }
      // Add new item with quantity 1
      return [...currentCart, { ...sweet, quantity: 1 }]
    })
  }

  /**
   * Remove an item completely from cart
   * @param productId - ID of product to remove
   */
  const removeFromCart = (productId: string) => {
    setCartItems((currentCart) => currentCart.filter((item) => item.id !== productId))
  }

  /**
   * Update quantity of a specific cart item
   * Removes item if quantity is 0 or less
   * @param productId - ID of product to update
   * @param newQty - New quantity value
   */
  const updateQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId)
      return
    }
    setCartItems((currentCart) => 
      currentCart.map((item) => 
        item.id === productId ? { ...item, quantity: newQty } : item
      )
    )
  }

  /**
   * Empty the entire cart
   */
  const clearCart = () => {
    setCartItems([])
  }

  // Calculate cart totals
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <MithaiCartContext.Provider
      value={{
        cart: cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        total: cartTotal,
        itemCount: totalItemCount,
      }}
    >
      {children}
    </MithaiCartContext.Provider>
  )
}

/**
 * Custom hook to access cart context
 * Must be used within a CartProvider
 * @returns Cart context with state and methods
 */
export function useCart() {
  const cartContext = useContext(MithaiCartContext)
  if (cartContext === undefined) {
    throw new Error("useCart hook must be used within a CartProvider component")
  }
  return cartContext
}
