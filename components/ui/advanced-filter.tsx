"use client";

import { useState, useEffect } from "react";
import { X, ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface FilterOption {
  value: string;
  label: string;
}

export interface CheckboxFilter {
  id: string;
  label: string;
  checked: boolean;
}

export interface SelectFilter {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
}

export interface QuickFilter {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
}

export interface ActiveFilter {
  id: string;
  label: string;
}

export interface FilterState {
  checkboxes: { [key: string]: boolean };
  selects: { [key: string]: string };
}

// ============================================
// ADVANCED FILTER MODAL
// ============================================

interface AdvancedFilterProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterState) => void;
  onClear: () => void;
  title?: string;
  checkboxFilters: CheckboxFilter[];
  selectFilters: SelectFilter[];
}

export function AdvancedFilter({
  isOpen,
  onClose,
  onApply,
  onClear,
  title = "Filters",
  checkboxFilters,
  selectFilters,
}: AdvancedFilterProps) {
  // Local state for filter values
  const [localCheckboxes, setLocalCheckboxes] = useState<{
    [key: string]: boolean;
  }>({});

  const [localSelects, setLocalSelects] = useState<{ [key: string]: string }>(
    {},
  );

  // Sync local state when modal opens or filters change
  useEffect(() => {
    if (isOpen) {
      const checkboxState: { [key: string]: boolean } = {};
      checkboxFilters.forEach((f) => (checkboxState[f.id] = f.checked));
      setLocalCheckboxes(checkboxState);

      const selectState: { [key: string]: string } = {};
      selectFilters.forEach((f) => (selectState[f.id] = f.value));
      setLocalSelects(selectState);
    }
  }, [isOpen, checkboxFilters, selectFilters]);

  const handleCheckboxChange = (id: string, checked: boolean) => {
    setLocalCheckboxes((prev) => ({ ...prev, [id]: checked }));
  };

  const handleSelectChange = (id: string, value: string) => {
    setLocalSelects((prev) => ({ ...prev, [id]: value }));
  };

  const handleReset = () => {
    const resetCheckboxes: { [key: string]: boolean } = {};
    checkboxFilters.forEach((f) => (resetCheckboxes[f.id] = false));
    setLocalCheckboxes(resetCheckboxes);

    const resetSelects: { [key: string]: string } = {};
    selectFilters.forEach((f) => (resetSelects[f.id] = "all"));
    setLocalSelects(resetSelects);
  };

  const handleApply = () => {
    onApply({
      checkboxes: localCheckboxes,
      selects: localSelects,
    });
    onClose();
  };

  // Count active filters
  const activeCount =
    Object.values(localCheckboxes).filter(Boolean).length +
    Object.values(localSelects).filter((v) => v && v !== "all").length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md p-0 gap-0 rounded-2xl overflow-hidden bg-white">
        {/* Header */}
        <DialogHeader className="p-5 pb-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center">
                <SlidersHorizontal className="w-4 h-4 text-gray-600" />
              </div>
              <DialogTitle className="text-lg font-semibold text-gray-900">
                {title}
              </DialogTitle>
            </div>
            {activeCount > 0 && (
              <button
                onClick={handleReset}
                className="text-sm font-medium text-cambodia-600 hover:text-cambodia-700"
              >
                Clear all
              </button>
            )}
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[60vh] overflow-y-auto">
          {/* Select Filters */}
          {selectFilters.length > 0 && (
            <div className="space-y-4">
              {selectFilters.map((filter) => (
                <div key={filter.id} className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    {filter.label}
                  </label>
                  <div className="relative">
                    <Select
                      value={localSelects[filter.id] || "all"}
                      onValueChange={(value) =>
                        handleSelectChange(filter.id, value)
                      }
                    >
                      <SelectTrigger className="w-full h-11 pl-4 pr-10 rounded-xl text-sm text-gray-700">
                        <SelectValue placeholder={filter.label} />
                      </SelectTrigger>

                      <SelectContent className="w-full min-w-[8rem]">
                        {filter.options.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Checkbox Filters */}
          {checkboxFilters.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-700">Quick Filters</p>
              <div className="space-y-3">
                {checkboxFilters.map((filter) => (
                  <label
                    key={filter.id}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <Checkbox
                      checked={localCheckboxes[filter.id] || false}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(filter.id, checked as boolean)
                      }
                      className="w-5 h-5 rounded border-2 border-gray-300 data-[state=checked]:bg-cambodia-500 data-[state=checked]:border-cambodia-500"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                      {filter.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 pt-4 border-t border-gray-100 flex gap-3">
          <Button
            variant="outline"
            onClick={() => onClose()}
            className="flex-1 h-11 rounded-xl border-gray-200 text-gray-600 font-medium hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleApply}
            className="flex-1 h-11 rounded-xl bg-cambodia-500 text-white font-medium hover:bg-cambodia-600"
          >
            Apply{activeCount > 0 && ` (${activeCount})`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================
// FILTER BAR - Clean Minimalist Design
// ============================================

interface FilterBarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  quickFilters: QuickFilter[];
  activeFilters: ActiveFilter[];
  onRemoveFilter: (id: string) => void;
  onClearAll: () => void;
  onOpenAdvanced: () => void;
  resultCount?: number;
  sortValue?: string;
  sortOptions?: FilterOption[];
  onSortChange?: (value: string) => void;
}

export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  quickFilters,
  activeFilters,
  onRemoveFilter,
  onClearAll,
  onOpenAdvanced,
  resultCount,
  sortValue,
  sortOptions,
  onSortChange,
}: FilterBarProps) {
  return (
    <div className="sticky top-16 z-40 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Search */}
          <div className="relative w-full sm:w-72 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Search destinations"
              className="w-full h-11 pl-12 pr-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-cambodia-500/20 focus:border-cambodia-500 transition-all"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 flex-1 overflow-x-auto">
            {quickFilters.map((filter) => (
              <div key={filter.id} className="relative flex-shrink-0">
                <Select
                  value={filter.value}
                  onValueChange={(value) => filter.onChange(value)}
                >
                  <SelectTrigger
                    className={`min-w-[150px] h-10 pl-3 pr-8 rounded-xl text-sm ${
                      filter.value && filter.value !== "all"
                        ? "border border-gray-300 text-gray-900 bg-white font-medium"
                        : "bg-gray-50 border border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <SelectValue placeholder={filter.label} />
                  </SelectTrigger>

                  <SelectContent>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}

            {/* Filters Button */}
            <Button
              variant="outline"
              onClick={onOpenAdvanced}
              className={`h-11 px-3 rounded-xl font-medium gap-2 flex-shrink-0 flex items-center justify-center ${
                activeFilters.length > 0
                  ? "bg-white border-gray-200 text-cambodia-700 hover:bg-cambodia-50"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
              aria-label="Open features filter"
              title="Features"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Feature</span>
              {activeFilters.length > 0 && (
                <span className="ml-2 inline-flex items-center gap-1 bg-cambodia-500 text-white text-xs font-semibold rounded-full px-2 py-0.5">
                  {activeFilters.length}
                </span>
              )}
            </Button>
          </div>

          {/* Sort */}
          {sortOptions && onSortChange && (
            <div className="relative flex-shrink-0">
              <Select
                value={sortValue}
                onValueChange={(value) => onSortChange(value)}
              >
                <SelectTrigger className="h-11 pl-3 pr-7 bg-white border border-gray-200 rounded-xl text-sm text-gray-600">
                  <SelectValue placeholder="Sort" />
                </SelectTrigger>

                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
            <span className="text-sm text-gray-500">
              {resultCount !== undefined && (
                <>
                  <span className="font-semibold text-gray-900">
                    {resultCount}
                  </span>{" "}
                  results •{" "}
                </>
              )}
              Active filters:
            </span>
            {activeFilters.map((filter) => (
              <span
                key={filter.id}
                className="inline-flex items-center gap-2 px-3 py-1 bg-cambodia-50 text-cambodia-700 text-xs font-medium rounded-full"
              >
                {filter.label}
                <button
                  onClick={() => onRemoveFilter(filter.id)}
                  aria-label={`Remove ${filter.label} filter`}
                  className="w-5 h-5 rounded-full hover:bg-cambodia-100 flex items-center justify-center text-cambodia-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            <button
              onClick={onClearAll}
              className="text-xs font-medium text-gray-500 hover:text-cambodia-600 transition-colors"
            >
              Clear all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
