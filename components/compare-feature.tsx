"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Check, Star, Clock, Users, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CompareItem {
  id: number;
  type: "tour" | "experience" | "destination";
  title: string;
  image?: string;
  price?: number;
  rating?: number;
  duration?: string;
  category?: string;
  location?: string;
  maxGroupSize?: number;
  highlights?: string[];
}

interface CompareContextType {
  items: CompareItem[];
  addToCompare: (item: CompareItem) => void;
  removeFromCompare: (id: number, type: string) => void;
  clearCompare: () => void;
  isInCompare: (id: number, type: string) => boolean;
}

// Compare Bar Component (shows at bottom when items selected)
export function CompareBar() {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("compare_items");
      if (saved) {
        setItems(JSON.parse(saved));
      }

      // Listen for compare updates
      const handleStorage = () => {
        const updated = localStorage.getItem("compare_items");
        if (updated) {
          setItems(JSON.parse(updated));
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener("compareUpdated", handleStorage);
      
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("compareUpdated", handleStorage);
      };
    }
  }, []);

  const removeItem = (id: number, type: string) => {
    const updated = items.filter((item) => !(item.id === id && item.type === type));
    setItems(updated);
    localStorage.setItem("compare_items", JSON.stringify(updated));
    window.dispatchEvent(new Event("compareUpdated"));
  };

  const clearAll = () => {
    setItems([]);
    localStorage.removeItem("compare_items");
    window.dispatchEvent(new Event("compareUpdated"));
  };

  if (items.length === 0) return null;

  return (
    <>
      {/* Floating Compare Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 overflow-x-auto">
            {items.map((item) => (
              <div
                key={`${item.type}-${item.id}`}
                className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 flex-shrink-0"
              >
                <div className="relative w-10 h-10 rounded overflow-hidden">
                  {item.image ? (
                    <Image src={item.image} alt={item.title} fill className="object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-200" />
                  )}
                </div>
                <span className="text-sm font-medium text-gray-700 max-w-[120px] truncate">
                  {item.title}
                </span>
                <button
                  onClick={() => removeItem(item.id, item.type)}
                  className="p-1 hover:bg-gray-200 rounded-full"
                  title="Remove from compare"
                  aria-label="Remove from compare"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <Button variant="outline" size="sm" onClick={clearAll}>
              Clear All
            </Button>
            <Button
              onClick={() => setShowModal(true)}
              disabled={items.length < 2}
              className="bg-cambodia-600 hover:bg-cambodia-700"
            >
              Compare ({items.length})
            </Button>
          </div>
        </div>
      </div>

      {/* Compare Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Compare</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
                title="Close"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-auto max-h-[calc(90vh-80px)]">
              <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(200px, 1fr))` }}>
                {items.map((item) => (
                  <div key={`${item.type}-${item.id}`} className="border border-gray-200 rounded-xl overflow-hidden">
                    {/* Image */}
                    <div className="relative aspect-[4/3]">
                      {item.image ? (
                        <Image src={item.image} alt={item.title} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-cambodia-100 to-teal-100" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{item.title}</h3>

                      <div className="space-y-2 text-sm">
                        {item.price && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Price</span>
                            <span className="font-semibold text-cambodia-600">${item.price}</span>
                          </div>
                        )}
                        {item.rating && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Rating</span>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span className="font-medium">{item.rating}</span>
                            </div>
                          </div>
                        )}
                        {item.duration && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Duration</span>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span>{item.duration}</span>
                            </div>
                          </div>
                        )}
                        {item.maxGroupSize && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Group Size</span>
                            <div className="flex items-center gap-1">
                              <Users className="w-4 h-4 text-gray-400" />
                              <span>Max {item.maxGroupSize}</span>
                            </div>
                          </div>
                        )}
                        {item.location && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">Location</span>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span className="truncate max-w-[100px]">{item.location}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {item.highlights && item.highlights.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <p className="text-xs font-medium text-gray-500 mb-2">Highlights</p>
                          <ul className="space-y-1">
                            {item.highlights.slice(0, 3).map((h, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-xs text-gray-600">
                                <Check className="w-3 h-3 text-green-500 flex-shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <Link href={`/${item.type}s/${item.id}`}>
                        <Button className="w-full mt-4 bg-cambodia-600 hover:bg-cambodia-700">
                          View Details
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Add to Compare Button
export function AddToCompareButton({
  item,
  className = "",
}: {
  item: CompareItem;
  className?: string;
}) {
  const [isInCompare, setIsInCompare] = useState(false);

  useEffect(() => {
    checkIfInCompare();
    window.addEventListener("compareUpdated", checkIfInCompare);
    return () => window.removeEventListener("compareUpdated", checkIfInCompare);
  }, [item.id, item.type]);

  const checkIfInCompare = () => {
    const saved = localStorage.getItem("compare_items");
    if (saved) {
      const items: CompareItem[] = JSON.parse(saved);
      setIsInCompare(items.some((i) => i.id === item.id && i.type === item.type));
    }
  };

  const toggleCompare = () => {
    const saved = localStorage.getItem("compare_items");
    let items: CompareItem[] = saved ? JSON.parse(saved) : [];

    if (isInCompare) {
      items = items.filter((i) => !(i.id === item.id && i.type === item.type));
    } else {
      if (items.length >= 4) {
        alert("You can compare up to 4 items at a time");
        return;
      }
      items.push(item);
    }

    localStorage.setItem("compare_items", JSON.stringify(items));
    window.dispatchEvent(new Event("compareUpdated"));
    checkIfInCompare();
  };

  return (
    <Button
      variant={isInCompare ? "default" : "outline"}
      size="sm"
      onClick={toggleCompare}
      className={`${isInCompare ? "bg-cambodia-600 hover:bg-cambodia-700" : ""} ${className}`}
    >
      {isInCompare ? (
        <>
          <Check className="w-4 h-4 mr-1" />
          In Compare
        </>
      ) : (
        "Add to Compare"
      )}
    </Button>
  );
}
