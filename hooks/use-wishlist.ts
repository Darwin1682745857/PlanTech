import { useState, useEffect, useCallback } from 'react'

export interface WishlistItem {
  id: string
  type: 'tour' | 'destination' | 'experience'
  itemId: number
  name: string
  description: string
  image: string
  price?: number
  rating?: number
  location?: string
  addedAt: string
}

// Helper to dispatch wishlist change event for navbar sync
const dispatchWishlistChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("wishlistChange"));
  }
};

export function useWishlist() {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadWishlist = useCallback(() => {
    try {
      const stored = localStorage.getItem('wishlist')
      if (stored) {
        setWishlist(JSON.parse(stored))
      } else {
        setWishlist([])
      }
    } catch (error) {
      console.error('Error loading wishlist:', error)
      setWishlist([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadWishlist()

    // Listen for storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'wishlist') {
        loadWishlist()
      }
    }

    // Listen for wishlist changes from other components
    const handleWishlistChange = () => {
      loadWishlist()
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('wishlistChange', handleWishlistChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('wishlistChange', handleWishlistChange)
    }
  }, [loadWishlist])

  const isInWishlist = useCallback((itemId: number, type: string): boolean => {
    return wishlist.some(item => item.itemId === itemId && item.type === type)
  }, [wishlist])

  const addToWishlist = useCallback((item: Omit<WishlistItem, 'id' | 'addedAt'>): boolean => {
    // Check if already exists
    const existingId = `${item.type}-${item.itemId}`
    const exists = wishlist.some(w => w.id === existingId)
    
    if (exists) {
      return false
    }

    const newItem: WishlistItem = {
      ...item,
      id: existingId,
      addedAt: new Date().toISOString(),
    }
    
    const updated = [...wishlist, newItem]
    setWishlist(updated)
    localStorage.setItem('wishlist', JSON.stringify(updated))
    
    // Dispatch event immediately for real-time navbar update
    dispatchWishlistChange()
    
    return true
  }, [wishlist])

  const removeFromWishlist = useCallback((itemId: number, type: string): boolean => {
    const updated = wishlist.filter(item => !(item.itemId === itemId && item.type === type))
    
    if (updated.length === wishlist.length) {
      return false // Item wasn't found
    }
    
    setWishlist(updated)
    localStorage.setItem('wishlist', JSON.stringify(updated))
    
    // Dispatch event immediately for real-time navbar update
    dispatchWishlistChange()
    
    return true
  }, [wishlist])

  const toggleWishlist = useCallback((item: Omit<WishlistItem, 'id' | 'addedAt'>): boolean => {
    const exists = isInWishlist(item.itemId, item.type)
    
    if (exists) {
      removeFromWishlist(item.itemId, item.type)
      return false // No longer in wishlist
    } else {
      addToWishlist(item)
      return true // Now in wishlist
    }
  }, [isInWishlist, addToWishlist, removeFromWishlist])

  const clearWishlist = useCallback(() => {
    setWishlist([])
    localStorage.removeItem('wishlist')
    dispatchWishlistChange()
  }, [])

  return {
    wishlist,
    isLoading,
    wishlistCount: wishlist.length,
    isInWishlist,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,
    refreshWishlist: loadWishlist,
  }
}
