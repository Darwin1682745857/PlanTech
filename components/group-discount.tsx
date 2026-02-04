"use client";

import { useState, useEffect } from "react";
import { Users, Percent, Calculator } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GroupDiscountProps {
  basePrice: number;
  guests: number;
  onDiscountCalculated?: (discount: number, totalPrice: number) => void;
  className?: string;
}

interface DiscountTier {
  minGuests: number;
  maxGuests: number;
  discount: number;
  label: string;
}

const discountTiers: DiscountTier[] = [
  { minGuests: 1, maxGuests: 3, discount: 0, label: "Standard" },
  { minGuests: 4, maxGuests: 6, discount: 5, label: "Small Group" },
  { minGuests: 7, maxGuests: 10, discount: 10, label: "Group" },
  { minGuests: 11, maxGuests: 15, discount: 15, label: "Large Group" },
  { minGuests: 16, maxGuests: 99, discount: 20, label: "Private Group" },
];

function getDiscountTier(guests: number): DiscountTier {
  return discountTiers.find(
    (tier) => guests >= tier.minGuests && guests <= tier.maxGuests
  ) || discountTiers[0];
}

export function GroupDiscountCalculator({
  basePrice,
  guests,
  onDiscountCalculated,
  className = "",
}: GroupDiscountProps) {
  const [tier, setTier] = useState<DiscountTier>(getDiscountTier(guests));

  useEffect(() => {
    const newTier = getDiscountTier(guests);
    setTier(newTier);

    const discountAmount = (basePrice * guests * newTier.discount) / 100;
    const totalPrice = basePrice * guests - discountAmount;

    if (onDiscountCalculated) {
      onDiscountCalculated(newTier.discount, totalPrice);
    }
  }, [guests, basePrice, onDiscountCalculated]);

  const originalTotal = basePrice * guests;
  const discountAmount = (originalTotal * tier.discount) / 100;
  const finalTotal = originalTotal - discountAmount;

  return (
    <div className={className}>
      {/* Discount Badge */}
      {tier.discount > 0 && (
        <div className="mb-3">
          <Badge className="bg-green-50 text-green-700 hover:bg-green-50 border-green-200">
            <Percent className="w-3 h-3 mr-1" />
            {tier.discount}% {tier.label} Discount Applied!
          </Badge>
        </div>
      )}

      {/* Price Breakdown */}
      <div className="bg-gray-50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">
            ${basePrice.toFixed(2)} × {guests} {guests === 1 ? "guest" : "guests"}
          </span>
          <span className="text-gray-900">${originalTotal.toFixed(2)}</span>
        </div>

        {tier.discount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span className="flex items-center gap-1">
              <Percent className="w-3.5 h-3.5" />
              {tier.label} discount ({tier.discount}%)
            </span>
            <span>-${discountAmount.toFixed(2)}</span>
          </div>
        )}

        <div className="border-t border-gray-200 pt-2 mt-2">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-900">Total</span>
            <div className="text-right">
              {tier.discount > 0 && (
                <span className="text-sm text-gray-400 line-through mr-2">
                  ${originalTotal.toFixed(2)}
                </span>
              )}
              <span className="text-xl font-bold text-cambodia-600">
                ${finalTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Next Tier Hint */}
      {tier.discount < 20 && (
        <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
          <Users className="w-3 h-3" />
          {(() => {
            const nextTier = discountTiers.find(t => t.discount > tier.discount);
            if (nextTier) {
              const guestsNeeded = nextTier.minGuests - guests;
              return `Add ${guestsNeeded} more ${guestsNeeded === 1 ? "guest" : "guests"} to get ${nextTier.discount}% off!`;
            }
            return null;
          })()}
        </p>
      )}
    </div>
  );
}

// Compact display for booking cards
export function GroupDiscountBadge({ guests }: { guests: number }) {
  const tier = getDiscountTier(guests);

  if (tier.discount === 0) return null;

  return (
    <div className="inline-flex items-center gap-1 text-green-600 text-sm font-medium">
      <Percent className="w-4 h-4" />
      <span>{tier.discount}% group discount</span>
    </div>
  );
}

// Discount tiers display
export function GroupDiscountTiers({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-3">
        <Calculator className="w-5 h-5 text-green-600" />
        <h4 className="font-semibold text-gray-900">Group Discounts</h4>
      </div>
      <div className="space-y-2">
        {discountTiers.filter(t => t.discount > 0).map((tier) => (
          <div
            key={tier.label}
            className="flex items-center justify-between text-sm bg-white/60 rounded-lg px-3 py-2"
          >
            <span className="text-gray-600">
              {tier.minGuests === tier.maxGuests 
                ? `${tier.minGuests} guests`
                : `${tier.minGuests}-${tier.maxGuests === 99 ? "+" : tier.maxGuests} guests`}
            </span>
            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
              {tier.discount}% off
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
