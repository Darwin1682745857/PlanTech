"use client";

import { useState, useEffect } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaPercent,
  FaDollarSign,
  FaCalendar,
  FaTicketAlt,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface PromoCode {
  id: number;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number | string;
  maxDiscount: number | string | null;
  minPurchase: number | string | null;
  maxUses: number | null;
  usedCount: number;
  maxUsesPerUser: number | null;
  validFrom: string;
  validTo: string;
  applicableTo: string | null;
  isActive: boolean;
}

export default function AdminPromoCodesPage() {
  const { toast } = useToast();
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPromoCode, setCurrentPromoCode] = useState<PromoCode | null>(
    null
  );
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    maxDiscount: "",
    minPurchase: "",
    maxUses: "",
    maxUsesPerUser: "1",
    validFrom: "",
    validTo: "",
    applicableTo: "all",
    isActive: true,
  });

  const discountTypes = [
    { value: "percentage", label: "Percentage (%)" },
    { value: "fixed", label: "Fixed Amount ($)" },
  ];

  const applicableToOptions = [
    { value: "all", label: "All Items" },
    { value: "tours", label: "Tours Only" },
    { value: "experiences", label: "Experiences Only" },
  ];

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    try {
      const response = await fetch("/api/promo-codes");
      const data = await response.json();
      if (data.success) {
        setPromoCodes(data.data);
      }
    } catch (error) {
      console.error("Error fetching promo codes:", error);
      toast({
        title: "Error",
        description: "Failed to fetch promo codes",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateForInput = (dateString: string) => {
    return new Date(dateString).toISOString().split("T")[0];
  };

  const handleOpenModal = (promoCode?: PromoCode) => {
    if (promoCode) {
      setIsEditing(true);
      setCurrentPromoCode(promoCode);
      setFormData({
        code: promoCode.code,
        description: promoCode.description || "",
        discountType: promoCode.discountType,
        discountValue: promoCode.discountValue?.toString() || "",
        maxDiscount: promoCode.maxDiscount?.toString() || "",
        minPurchase: promoCode.minPurchase?.toString() || "",
        maxUses: promoCode.maxUses?.toString() || "",
        maxUsesPerUser: promoCode.maxUsesPerUser?.toString() || "1",
        validFrom: formatDateForInput(promoCode.validFrom),
        validTo: formatDateForInput(promoCode.validTo),
        applicableTo: promoCode.applicableTo || "all",
        isActive: promoCode.isActive,
      });
    } else {
      setIsEditing(false);
      setCurrentPromoCode(null);
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      setFormData({
        code: "",
        description: "",
        discountType: "percentage",
        discountValue: "",
        maxDiscount: "",
        minPurchase: "",
        maxUses: "",
        maxUsesPerUser: "1",
        validFrom: today.toISOString().split("T")[0],
        validTo: nextMonth.toISOString().split("T")[0],
        applicableTo: "all",
        isActive: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentPromoCode(null);
  };

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData({ ...formData, code: `PROMO${code}` });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.code ||
      !formData.discountValue ||
      !formData.validFrom ||
      !formData.validTo
    ) {
      toast({
        title: "Error",
        description:
          "Code, discount value, valid from, and valid to are required",
        variant: "destructive",
      });
      return;
    }

    try {
      const url = isEditing
        ? `/api/promo-codes/${currentPromoCode?.id}`
        : "/api/promo-codes";

      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: formData.code.toUpperCase(),
          description: formData.description || null,
          discountType: formData.discountType,
          discountValue: parseFloat(formData.discountValue),
          maxDiscount: formData.maxDiscount
            ? parseFloat(formData.maxDiscount)
            : null,
          minPurchase: formData.minPurchase
            ? parseFloat(formData.minPurchase)
            : null,
          maxUses: formData.maxUses ? parseInt(formData.maxUses) : null,
          maxUsesPerUser: formData.maxUsesPerUser
            ? parseInt(formData.maxUsesPerUser)
            : 1,
          validFrom: new Date(formData.validFrom).toISOString(),
          validTo: new Date(formData.validTo).toISOString(),
          applicableTo: formData.applicableTo,
          isActive: formData.isActive,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: isEditing
            ? "Promo code updated successfully"
            : "Promo code created successfully",
        });
        handleCloseModal();
        fetchPromoCodes();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to save promo code",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving promo code:", error);
      toast({
        title: "Error",
        description: "Failed to save promo code",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this promo code?")) return;

    try {
      const response = await fetch(`/api/promo-codes/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast({
          title: "Success",
          description: "Promo code deleted successfully",
        });
        fetchPromoCodes();
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to delete promo code",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting promo code:", error);
      toast({
        title: "Error",
        description: "Failed to delete promo code",
        variant: "destructive",
      });
    }
  };

  const isExpired = (validTo: string) => {
    return new Date(validTo) < new Date();
  };

  const isNotStarted = (validFrom: string) => {
    return new Date(validFrom) > new Date();
  };

  const getStatus = (promoCode: PromoCode) => {
    if (!promoCode.isActive)
      return { label: "Inactive", color: "bg-gray-100 text-gray-800" };
    if (isExpired(promoCode.validTo))
      return { label: "Expired", color: "bg-red-100 text-red-800" };
    if (isNotStarted(promoCode.validFrom))
      return { label: "Scheduled", color: "bg-blue-100 text-blue-800" };
    if (promoCode.maxUses && promoCode.usedCount >= promoCode.maxUses)
      return { label: "Exhausted", color: "bg-orange-100 text-orange-800" };
    return { label: "Active", color: "bg-green-100 text-green-800" };
  };

  const filteredPromoCodes = promoCodes.filter(
    (promo) =>
      promo.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Promo Codes</h1>
          <p className="text-sm text-muted-foreground">
            Manage discount codes and promotions
          </p>
        </div>
        <Button onClick={() => handleOpenModal()} size="sm" className="h-9">
          <FaPlus className="mr-2 h-3 w-3" />
          Add Promo Code
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search promo codes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <span className="text-sm text-muted-foreground ml-auto">
          {filteredPromoCodes.length} code
          {filteredPromoCodes.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-8 text-muted-foreground">
          Loading promo codes...
        </div>
      ) : filteredPromoCodes.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <FaTicketAlt className="mx-auto h-8 w-8 mb-2 opacity-50" />
          No promo codes found
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Code
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Discount
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Validity
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Usage
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPromoCodes.map((promoCode) => {
                const status = getStatus(promoCode);
                return (
                  <tr key={promoCode.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-primary">
                        {promoCode.code}
                      </p>
                      {promoCode.description && (
                        <p className="text-xs text-muted-foreground">
                          {promoCode.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center text-sm">
                        {promoCode.discountType === "percentage" ? (
                          <FaPercent className="mr-1 h-3 w-3 text-green-500" />
                        ) : (
                          <FaDollarSign className="mr-1 h-3 w-3 text-green-500" />
                        )}
                        <span className="font-medium">
                          {promoCode.discountType === "percentage"
                            ? `${Number(promoCode.discountValue)}%`
                            : `$${Number(promoCode.discountValue).toFixed(2)}`}
                        </span>
                      </div>
                      {promoCode.minPurchase && (
                        <p className="text-xs text-muted-foreground">
                          Min: ${Number(promoCode.minPurchase).toFixed(2)}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <p>{formatDate(promoCode.validFrom)}</p>
                      <p className="text-xs text-muted-foreground">
                        to {formatDate(promoCode.validTo)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {promoCode.usedCount} / {promoCode.maxUses || "∞"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenModal(promoCode)}
                          className="h-8 w-8 p-0"
                        >
                          <FaEdit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(promoCode.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <FaTrash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Promo Code" : "Create New Promo Code"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Promo Code *</Label>
              <div className="flex gap-2">
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="SUMMER2024"
                  className="font-mono uppercase"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={generateRandomCode}
                >
                  Generate
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Summer discount for all tours"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountType">Discount Type *</Label>
                <Select
                  value={formData.discountType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, discountType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {discountTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountValue">
                  Discount Value *{" "}
                  {formData.discountType === "percentage" ? "(%)" : "($)"}
                </Label>
                <Input
                  id="discountValue"
                  type="number"
                  step="0.01"
                  min="0"
                  max={
                    formData.discountType === "percentage" ? "100" : undefined
                  }
                  value={formData.discountValue}
                  onChange={(e) =>
                    setFormData({ ...formData, discountValue: e.target.value })
                  }
                  placeholder={
                    formData.discountType === "percentage" ? "20" : "50.00"
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxDiscount">Max Discount ($)</Label>
                <Input
                  id="maxDiscount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.maxDiscount}
                  onChange={(e) =>
                    setFormData({ ...formData, maxDiscount: e.target.value })
                  }
                  placeholder="100.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="minPurchase">Min Purchase ($)</Label>
                <Input
                  id="minPurchase"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.minPurchase}
                  onChange={(e) =>
                    setFormData({ ...formData, minPurchase: e.target.value })
                  }
                  placeholder="50.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="validFrom">Valid From *</Label>
                <Input
                  id="validFrom"
                  type="date"
                  value={formData.validFrom}
                  onChange={(e) =>
                    setFormData({ ...formData, validFrom: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="validTo">Valid To *</Label>
                <Input
                  id="validTo"
                  type="date"
                  value={formData.validTo}
                  onChange={(e) =>
                    setFormData({ ...formData, validTo: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxUses">Max Uses (total)</Label>
                <Input
                  id="maxUses"
                  type="number"
                  min="1"
                  value={formData.maxUses}
                  onChange={(e) =>
                    setFormData({ ...formData, maxUses: e.target.value })
                  }
                  placeholder="Unlimited"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxUsesPerUser">Max Uses Per User</Label>
                <Input
                  id="maxUsesPerUser"
                  type="number"
                  min="1"
                  value={formData.maxUsesPerUser}
                  onChange={(e) =>
                    setFormData({ ...formData, maxUsesPerUser: e.target.value })
                  }
                  placeholder="1"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="applicableTo">Applicable To</Label>
              <Select
                value={formData.applicableTo}
                onValueChange={(value) =>
                  setFormData({ ...formData, applicableTo: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select applicable items" />
                </SelectTrigger>
                <SelectContent>
                  {applicableToOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className="rounded border-gray-300"
              />
              <Label htmlFor="isActive">Active</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-cambodia-500 hover:bg-cambodia-600"
              >
                {isEditing ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
