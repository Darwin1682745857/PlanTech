"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { useToast } from "@/hooks/use-toast";

export interface WishlistItem {
  id: string;
  type: "tour" | "destination" | "experience";
  itemId: number;
  name: string;
  description: string;
  image: string;
  price?: number;
  rating?: number;
  location?: string;
  addedAt: string;
}

interface WishlistContextType {
  wishlist: WishlistItem[];
  isLoading: boolean;
  addToWishlist: (item: Omit<WishlistItem, "id" | "addedAt">) => boolean;
  removeFromWishlist: (id: string) => void;
  removeByItemId: (itemId: number, type: string) => void;
  isInWishlist: (type: string, itemId: number) => boolean;
  toggleWishlist: (item: Omit<WishlistItem, "id" | "addedAt">) => boolean;
  clearWishlist: () => void;
  wishlistCount: number;
  refreshWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

// Helper to dispatch wishlist change event for navbar sync
const dispatchWishlistChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("wishlistChange"));
  }
};

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadWishlist = useCallback(async () => {
    try {
      const userEmail = localStorage.getItem("userEmail");
      // If user is logged in, fetch server-side wishlist and hydrate with item details
      if (userEmail) {
        try {
          const res = await fetch(
            `/api/wishlist?email=${encodeURIComponent(userEmail)}`,
          );
          const json = await res.json();
          if (res.ok && json.success && Array.isArray(json.data)) {
            const items = json.data as Array<any>;
            // For destinations, fetch basic details in parallel
            const hydrated: WishlistItem[] = await Promise.all(
              items.map(async (it) => {
                const type = it.itemType || it.type || "destination";
                const itemId = Number(it.itemId || it.itemId);
                let name = "";
                let description = "";
                let image = "";
                try {
                  if (type === "destination") {
                    const r = await fetch(`/api/destinations/${itemId}`);
                    const d = await r.json();
                    if (r.ok && d && d.success && d.data) {
                      name = d.data.name || "";
                      description = d.data.excerpt || d.data.description || "";
                      image =
                        d.data.image ||
                        (Array.isArray(d.data.images)
                          ? d.data.images[0]
                          : "") ||
                        "";
                    }
                  }
                } catch (e) {
                  // ignore detail fetch failures
                }

                return {
                  id: `${type}-${itemId}`,
                  type: type as any,
                  itemId: itemId,
                  name: name || `${type} ${itemId}`,
                  description: description || "",
                  image: image || "",
                  addedAt: it.createdAt || new Date().toISOString(),
                } as WishlistItem;
              }),
            );

            setWishlist(hydrated);
            // Cache locally for instant UI on next loads
            try {
              localStorage.setItem("wishlist", JSON.stringify(hydrated));
            } catch {}
            return;
          }
        } catch (e) {
          console.error("Failed to fetch server wishlist", e);
          // fallback to local cache
        }
      }

      // Fallback: load from localStorage
      const stored = localStorage.getItem("wishlist");
      if (stored) {
        const parsed = JSON.parse(stored);
        setWishlist(parsed);
      } else {
        setWishlist([]);
      }
    } catch (error) {
      console.error("Error loading wishlist:", error);
      setWishlist([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveWishlist = useCallback((items: WishlistItem[]) => {
    try {
      localStorage.setItem("wishlist", JSON.stringify(items));
      // Dispatch event immediately for real-time navbar update
      dispatchWishlistChange();
    } catch (error) {
      console.error("Error saving wishlist:", error);
    }
  }, []);

  // Load wishlist from localStorage on mount
  useEffect(() => {
    // loadWishlist may be async but we call it here
    (async () => {
      await loadWishlist();
    })();

    // Listen for storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "wishlist") {
        loadWishlist();
      }
      // Clear wishlist when user logs out
      if (e.key === "userEmail" && !e.newValue) {
        setWishlist([]);
        localStorage.removeItem("wishlist");
      }
    };

    // Listen for wishlist changes from other components
    const handleWishlistChange = () => {
      loadWishlist();
    };

    // Listen for authentication changes
    const handleAuthChange = () => {
      const userEmail = localStorage.getItem("userEmail");
      if (!userEmail) {
        setWishlist([]);
        localStorage.removeItem("wishlist");
      } else {
        loadWishlist();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("wishlistChange", handleWishlistChange);
    window.addEventListener("authChange", handleAuthChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("wishlistChange", handleWishlistChange);
      window.removeEventListener("authChange", handleAuthChange);
    };
  }, [loadWishlist]);

  const refreshWishlist = useCallback(() => {
    loadWishlist();
  }, [loadWishlist]);

  const addToWishlist = useCallback(
    (item: Omit<WishlistItem, "id" | "addedAt">): boolean => {
      // Local optimistic add - server sync is handled in toggleWishlist when user is logged in
      const existingId = `${item.type}-${item.itemId}`;
      const exists = wishlist.some((w) => w.id === existingId);

      if (exists) {
        return false;
      }

      const newItem: WishlistItem = {
        ...item,
        id: existingId,
        addedAt: new Date().toISOString(),
      };

      const updated = [...wishlist, newItem];
      setWishlist(updated);
      saveWishlist(updated);

      toast({
        title: "Added to wishlist",
        description: `${item.name} has been added to your wishlist`,
      });

      return true;
    },
    [wishlist, saveWishlist, toast],
  );

  const removeFromWishlist = useCallback(
    (id: string) => {
      const item = wishlist.find((w) => w.id === id);
      const updated = wishlist.filter((w) => w.id !== id);
      setWishlist(updated);
      saveWishlist(updated);

      toast({
        title: "Removed from wishlist",
        description: item
          ? `${item.name} has been removed`
          : "Item removed from wishlist",
      });
    },
    [wishlist, saveWishlist, toast],
  );

  const removeByItemId = useCallback(
    (itemId: number, type: string) => {
      const id = `${type}-${itemId}`;
      removeFromWishlist(id);
    },
    [removeFromWishlist],
  );

  const isInWishlist = useCallback(
    (type: string, itemId: number): boolean => {
      return wishlist.some(
        (item) => item.type === type && item.itemId === itemId,
      );
    },
    [wishlist],
  );

  const toggleWishlist = useCallback(
    (item: Omit<WishlistItem, "id" | "addedAt">): boolean => {
      const id = `${item.type}-${item.itemId}`;
      const exists = wishlist.some((w) => w.id === id);

      // Optimistic local toggle
      if (exists) {
        const itemToRemove = wishlist.find((w) => w.id === id);
        const updated = wishlist.filter((w) => w.id !== id);
        setWishlist(updated);
        saveWishlist(updated);

        toast({
          title: "Removed from wishlist",
          description: itemToRemove
            ? `${itemToRemove.name} has been removed`
            : "Item removed from wishlist",
        });

        // If user is logged in, sync to server
        (async () => {
          const userEmail = localStorage.getItem("userEmail");
          if (!userEmail) return;
          try {
            const res = await fetch("/api/wishlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                itemType: item.type,
                itemId: item.itemId,
                email: userEmail,
              }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              // revert
              const reverted = [...(wishlist || []), item as WishlistItem];
              setWishlist(reverted);
              saveWishlist(reverted);
              toast({
                title: "Could not remove from wishlist",
                variant: "destructive",
              });
            }
          } catch (e) {
            // revert on network error
            const reverted = [...(wishlist || []), item as WishlistItem];
            setWishlist(reverted);
            saveWishlist(reverted);
            toast({ title: "Network error", variant: "destructive" });
          }
        })();

        return false; // Not in wishlist after toggle
      } else {
        // Add item locally first
        const newItem: WishlistItem = {
          ...item,
          id,
          addedAt: new Date().toISOString(),
        };

        const updated = [...wishlist, newItem];
        setWishlist(updated);
        saveWishlist(updated);

        toast({
          title: "Added to wishlist",
          description: `${item.name} has been added to your wishlist`,
        });

        // If user logged in, sync with server
        (async () => {
          const userEmail = localStorage.getItem("userEmail");
          if (!userEmail) return;
          try {
            const res = await fetch("/api/wishlist", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                itemType: item.type,
                itemId: item.itemId,
                email: userEmail,
              }),
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
              // revert
              const reverted = wishlist.filter((w) => w.id !== id);
              setWishlist(reverted);
              saveWishlist(reverted);
              toast({
                title: "Could not add to wishlist",
                variant: "destructive",
              });
            } else {
              // refresh from server to keep authoritative state
              try {
                const r2 = await fetch(
                  `/api/wishlist?email=${encodeURIComponent(userEmail)}`,
                );
                const j2 = await r2.json();
                if (r2.ok && j2.success && Array.isArray(j2.data)) {
                  // hydrate items similar to loadWishlist
                  const serverItems = await Promise.all(
                    j2.data.map(async (it: any) => {
                      const itemId = Number(it.itemId);
                      let name = "";
                      let description = "";
                      let image = "";
                      try {
                        if (it.itemType === "destination") {
                          const r = await fetch(`/api/destinations/${itemId}`);
                          const d = await r.json();
                          if (r.ok && d && d.success && d.data) {
                            name = d.data.name || "";
                            description =
                              d.data.excerpt || d.data.description || "";
                            image =
                              d.data.image ||
                              (Array.isArray(d.data.images)
                                ? d.data.images[0]
                                : "") ||
                              "";
                          }
                        }
                      } catch (e) {}
                      return {
                        id: `${it.itemType}-${itemId}`,
                        type: it.itemType,
                        itemId,
                        name: name || `${it.itemType} ${itemId}`,
                        description: description || "",
                        image: image || "",
                        addedAt: it.createdAt || new Date().toISOString(),
                      } as WishlistItem;
                    }),
                  );
                  setWishlist(serverItems);
                  saveWishlist(serverItems);
                }
              } catch (err) {
                // ignore
              }
            }
          } catch (e) {
            const reverted = wishlist.filter((w) => w.id !== id);
            setWishlist(reverted);
            saveWishlist(reverted);
            toast({ title: "Network error", variant: "destructive" });
          }
        })();

        return true; // In wishlist after toggle
      }
    },
    [wishlist, saveWishlist, toast],
  );

  const clearWishlist = useCallback(() => {
    setWishlist([]);
    localStorage.removeItem("wishlist");
    dispatchWishlistChange();

    toast({
      title: "Wishlist cleared",
      description: "All items have been removed from your wishlist",
    });
  }, [toast]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isLoading,
        addToWishlist,
        removeFromWishlist,
        removeByItemId,
        isInWishlist,
        toggleWishlist,
        clearWishlist,
        wishlistCount: wishlist.length,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
