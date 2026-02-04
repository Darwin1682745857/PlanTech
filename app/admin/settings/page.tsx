"use client";

import { useState } from "react";
import {
  FaCog,
  FaSave,
  FaGlobe,
  FaEnvelope,
  FaBell,
  FaLock,
  FaPalette,
  FaDatabase,
  FaShieldAlt,
  FaFileInvoice,
  FaMoneyBillWave,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<
    "general" | "email" | "notifications" | "security" | "payment"
  >("general");

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    siteName: "Explore Cambodia",
    siteDescription: "Discover the beauty of Cambodia",
    contactEmail: "info@cambodiatrails.com",
    contactPhone: "+855 12 345 678",
    address: "Siem Reap, Cambodia",
    timezone: "Asia/Phnom_Penh",
    language: "en",
    currency: "USD",
  });

  // Email Settings
  const [emailSettings, setEmailSettings] = useState({
    smtpHost: "smtp.gmail.com",
    smtpPort: "587",
    smtpUser: "noreply@cambodiatrails.com",
    smtpPassword: "••••••••",
    fromEmail: "noreply@cambodiatrails.com",
    fromName: "Explore Cambodia",
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    bookingConfirmation: true,
    bookingCancellation: true,
    newBookingAdmin: true,
    dailyReports: false,
    weeklyReports: true,
    monthlyReports: true,
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    sessionTimeout: "30",
    maxLoginAttempts: "5",
    passwordMinLength: "8",
    requireSpecialChar: true,
    requireNumber: true,
    twoFactorAuth: false,
  });

  // Payment Settings
  const [paymentSettings, setPaymentSettings] = useState({
    paymentGateway: "stripe",
    stripePublicKey: "pk_test_••••••••",
    stripeSecretKey: "sk_test_••••••••",
    paypalClientId: "",
    paypalSecret: "",
    currency: "USD",
    taxRate: "10",
    processingFee: "2.5",
  });

  const handleSaveGeneral = () => {
    // Save general settings
    toast({ title: "General settings saved successfully!" });
  };

  const handleSaveEmail = () => {
    // Save email settings
    toast({ title: "Email settings saved successfully!" });
  };

  const handleSaveNotifications = () => {
    // Save notification settings
    toast({ title: "Notification settings saved successfully!" });
  };

  const handleSaveSecurity = () => {
    // Save security settings
    toast({ title: "Security settings saved successfully!" });
  };

  const handleSavePayment = () => {
    // Save payment settings
    toast({ title: "Payment settings saved successfully!" });
  };

  const tabs = [
    { id: "general", label: "General", icon: FaCog },
    { id: "email", label: "Email", icon: FaEnvelope },
    { id: "notifications", label: "Notifications", icon: FaBell },
    { id: "security", label: "Security", icon: FaLock },
    { id: "payment", label: "Payment", icon: FaMoneyBillWave },
  ];

  return (
    <div className="p-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your application settings
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "text-primary border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <div className="rounded-lg border p-6 space-y-6">
          <h2 className="text-lg font-medium">General Settings</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="siteName">Site Name *</Label>
              <Input
                id="siteName"
                className="h-9"
                value={generalSettings.siteName}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    siteName: e.target.value,
                  })
                }
                placeholder="Explore Cambodia"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email *</Label>
              <Input
                id="contactEmail"
                type="email"
                className="h-9"
                value={generalSettings.contactEmail}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    contactEmail: e.target.value,
                  })
                }
                placeholder="info@cambodiatrails.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input
                id="contactPhone"
                className="h-9"
                value={generalSettings.contactPhone}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    contactPhone: e.target.value,
                  })
                }
                placeholder="+855 12 345 678"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                className="h-9"
                value={generalSettings.address}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    address: e.target.value,
                  })
                }
                placeholder="Siem Reap, Cambodia"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <select
                id="timezone"
                value={generalSettings.timezone}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    timezone: e.target.value,
                  })
                }
                className="w-full h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="Asia/Phnom_Penh">
                  Asia/Phnom Penh (Cambodia)
                </option>
                <option value="Asia/Bangkok">Asia/Bangkok (Thailand)</option>
                <option value="Asia/Ho_Chi_Minh">
                  Asia/Ho Chi Minh (Vietnam)
                </option>
                <option value="UTC">UTC</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Default Language</Label>
              <select
                id="language"
                value={generalSettings.language}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    language: e.target.value,
                  })
                }
                className="w-full h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="en">English</option>
                <option value="km">Khmer</option>
                <option value="zh">Chinese</option>
                <option value="fr">French</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                value={generalSettings.currency}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    currency: e.target.value,
                  })
                }
                className="w-full h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="KHR">KHR - Cambodian Riel</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
              </select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="siteDescription">Site Description</Label>
              <textarea
                id="siteDescription"
                value={generalSettings.siteDescription}
                onChange={(e) =>
                  setGeneralSettings({
                    ...generalSettings,
                    siteDescription: e.target.value,
                  })
                }
                rows={3}
                className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Discover the beauty of Cambodia"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSaveGeneral} size="sm" className="h-9">
              <FaSave className="mr-2 h-3 w-3" />
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Email Settings */}
      {activeTab === "email" && (
        <div className="rounded-lg border p-6 space-y-6">
          <h2 className="text-lg font-medium">Email Settings</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="smtpHost">SMTP Host *</Label>
              <Input
                id="smtpHost"
                className="h-9"
                value={emailSettings.smtpHost}
                onChange={(e) =>
                  setEmailSettings({
                    ...emailSettings,
                    smtpHost: e.target.value,
                  })
                }
                placeholder="smtp.gmail.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtpPort">SMTP Port *</Label>
              <Input
                id="smtpPort"
                className="h-9"
                value={emailSettings.smtpPort}
                onChange={(e) =>
                  setEmailSettings({
                    ...emailSettings,
                    smtpPort: e.target.value,
                  })
                }
                placeholder="587"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtpUser">SMTP Username</Label>
              <Input
                id="smtpUser"
                className="h-9"
                value={emailSettings.smtpUser}
                onChange={(e) =>
                  setEmailSettings({
                    ...emailSettings,
                    smtpUser: e.target.value,
                  })
                }
                placeholder="noreply@cambodiatrails.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="smtpPassword">SMTP Password</Label>
              <Input
                id="smtpPassword"
                type="password"
                className="h-9"
                value={emailSettings.smtpPassword}
                onChange={(e) =>
                  setEmailSettings({
                    ...emailSettings,
                    smtpPassword: e.target.value,
                  })
                }
                placeholder="••••••••"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fromEmail">From Email *</Label>
              <Input
                id="fromEmail"
                type="email"
                className="h-9"
                value={emailSettings.fromEmail}
                onChange={(e) =>
                  setEmailSettings({
                    ...emailSettings,
                    fromEmail: e.target.value,
                  })
                }
                placeholder="noreply@cambodiatrails.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fromName">From Name *</Label>
              <Input
                id="fromName"
                className="h-9"
                value={emailSettings.fromName}
                onChange={(e) =>
                  setEmailSettings({
                    ...emailSettings,
                    fromName: e.target.value,
                  })
                }
                placeholder="Explore Cambodia"
              />
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Note:</strong> Make sure to test your email configuration
              after saving. Email notifications for bookings and confirmations
              depend on these settings.
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" className="h-9">
              Test Email
            </Button>
            <Button onClick={handleSaveEmail} size="sm" className="h-9">
              <FaSave className="mr-2 h-3 w-3" />
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Notification Settings */}
      {activeTab === "notifications" && (
        <div className="rounded-lg border p-6 space-y-6">
          <h2 className="text-lg font-medium">Notification Settings</h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium mb-3">Email Notifications</h3>
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={notificationSettings.emailNotifications}
                  onChange={(e) =>
                    setNotificationSettings({
                      ...notificationSettings,
                      emailNotifications: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-primary rounded focus:ring-primary"
                />
                <div>
                  <p className="text-sm font-medium">
                    Enable Email Notifications
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Master switch for all email notifications
                  </p>
                </div>
              </label>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-3">
                Booking Notifications
              </h3>
              <div className="space-y-1">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                  <input
                    type="checkbox"
                    checked={notificationSettings.bookingConfirmation}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        bookingConfirmation: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Booking Confirmation</p>
                    <p className="text-xs text-muted-foreground">
                      Send email when booking is confirmed
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                  <input
                    type="checkbox"
                    checked={notificationSettings.bookingCancellation}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        bookingCancellation: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Booking Cancellation</p>
                    <p className="text-xs text-muted-foreground">
                      Send email when booking is cancelled
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                  <input
                    type="checkbox"
                    checked={notificationSettings.newBookingAdmin}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        newBookingAdmin: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">New Booking (Admin)</p>
                    <p className="text-xs text-muted-foreground">
                      Notify admin when new booking is created
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium mb-3">Reports</h3>
              <div className="space-y-1">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                  <input
                    type="checkbox"
                    checked={notificationSettings.dailyReports}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        dailyReports: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Daily Reports</p>
                    <p className="text-xs text-muted-foreground">
                      Receive daily summary reports
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                  <input
                    type="checkbox"
                    checked={notificationSettings.weeklyReports}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        weeklyReports: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Weekly Reports</p>
                    <p className="text-xs text-muted-foreground">
                      Receive weekly summary reports
                    </p>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                  <input
                    type="checkbox"
                    checked={notificationSettings.monthlyReports}
                    onChange={(e) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        monthlyReports: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-primary rounded focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Monthly Reports</p>
                    <p className="text-xs text-muted-foreground">
                      Receive monthly summary reports
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSaveNotifications} size="sm" className="h-9">
              <FaSave className="mr-2 h-3 w-3" />
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === "security" && (
        <div className="rounded-lg border p-6 space-y-6">
          <h2 className="text-lg font-medium">Security Settings</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (min)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                className="h-9"
                value={securitySettings.sessionTimeout}
                onChange={(e) =>
                  setSecuritySettings({
                    ...securitySettings,
                    sessionTimeout: e.target.value,
                  })
                }
                placeholder="30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
              <Input
                id="maxLoginAttempts"
                type="number"
                className="h-9"
                value={securitySettings.maxLoginAttempts}
                onChange={(e) =>
                  setSecuritySettings({
                    ...securitySettings,
                    maxLoginAttempts: e.target.value,
                  })
                }
                placeholder="5"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="passwordMinLength">Password Min Length</Label>
              <Input
                id="passwordMinLength"
                type="number"
                className="h-9"
                value={securitySettings.passwordMinLength}
                onChange={(e) =>
                  setSecuritySettings({
                    ...securitySettings,
                    passwordMinLength: e.target.value,
                  })
                }
                placeholder="8"
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-3">Password Requirements</h3>
            <div className="space-y-1">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={securitySettings.requireSpecialChar}
                  onChange={(e) =>
                    setSecuritySettings({
                      ...securitySettings,
                      requireSpecialChar: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-primary rounded focus:ring-primary"
                />
                <div>
                  <p className="text-sm font-medium">
                    Require Special Character
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Password must contain at least one special character
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={securitySettings.requireNumber}
                  onChange={(e) =>
                    setSecuritySettings({
                      ...securitySettings,
                      requireNumber: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-primary rounded focus:ring-primary"
                />
                <div>
                  <p className="text-sm font-medium">Require Number</p>
                  <p className="text-xs text-muted-foreground">
                    Password must contain at least one number
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-md hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={securitySettings.twoFactorAuth}
                  onChange={(e) =>
                    setSecuritySettings({
                      ...securitySettings,
                      twoFactorAuth: e.target.checked,
                    })
                  }
                  className="w-4 h-4 text-primary rounded focus:ring-primary"
                />
                <div>
                  <p className="text-sm font-medium">
                    Enable Two-Factor Authentication
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Require 2FA for all admin accounts
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              <strong>Warning:</strong> Changing security settings may affect
              all users. Make sure to notify your team before applying changes.
            </p>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSaveSecurity} size="sm" className="h-9">
              <FaSave className="mr-2 h-3 w-3" />
              Save Changes
            </Button>
          </div>
        </div>
      )}

      {/* Payment Settings */}
      {activeTab === "payment" && (
        <div className="rounded-lg border p-6 space-y-6">
          <h2 className="text-lg font-medium">Payment Settings</h2>

          <div className="space-y-2">
            <Label htmlFor="paymentGateway">Payment Gateway</Label>
            <select
              id="paymentGateway"
              value={paymentSettings.paymentGateway}
              onChange={(e) =>
                setPaymentSettings({
                  ...paymentSettings,
                  paymentGateway: e.target.value,
                })
              }
              className="w-full h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="stripe">Stripe</option>
              <option value="paypal">PayPal</option>
              <option value="both">Both</option>
            </select>
          </div>

          {(paymentSettings.paymentGateway === "stripe" ||
            paymentSettings.paymentGateway === "both") && (
            <div className="p-4 bg-muted/30 rounded-lg space-y-4">
              <h3 className="text-sm font-medium">Stripe Configuration</h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stripePublicKey">
                    Stripe Publishable Key
                  </Label>
                  <Input
                    id="stripePublicKey"
                    className="h-9"
                    value={paymentSettings.stripePublicKey}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        stripePublicKey: e.target.value,
                      })
                    }
                    placeholder="pk_test_..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stripeSecretKey">Stripe Secret Key</Label>
                  <Input
                    id="stripeSecretKey"
                    type="password"
                    className="h-9"
                    value={paymentSettings.stripeSecretKey}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        stripeSecretKey: e.target.value,
                      })
                    }
                    placeholder="sk_test_..."
                  />
                </div>
              </div>
            </div>
          )}

          {(paymentSettings.paymentGateway === "paypal" ||
            paymentSettings.paymentGateway === "both") && (
            <div className="p-4 bg-muted/30 rounded-lg space-y-4">
              <h3 className="text-sm font-medium">PayPal Configuration</h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="paypalClientId">PayPal Client ID</Label>
                  <Input
                    id="paypalClientId"
                    className="h-9"
                    value={paymentSettings.paypalClientId}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        paypalClientId: e.target.value,
                      })
                    }
                    placeholder="AX..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paypalSecret">PayPal Secret</Label>
                  <Input
                    id="paypalSecret"
                    type="password"
                    className="h-9"
                    value={paymentSettings.paypalSecret}
                    onChange={(e) =>
                      setPaymentSettings({
                        ...paymentSettings,
                        paypalSecret: e.target.value,
                      })
                    }
                    placeholder="EO..."
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-medium mb-3">Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <select
                  id="currency"
                  value={paymentSettings.currency}
                  onChange={(e) =>
                    setPaymentSettings({
                      ...paymentSettings,
                      currency: e.target.value,
                    })
                  }
                  className="w-full h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="KHR">KHR - Cambodian Riel</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  step="0.1"
                  className="h-9"
                  value={paymentSettings.taxRate}
                  onChange={(e) =>
                    setPaymentSettings({
                      ...paymentSettings,
                      taxRate: e.target.value,
                    })
                  }
                  placeholder="10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="processingFee">Processing Fee (%)</Label>
                <Input
                  id="processingFee"
                  type="number"
                  step="0.1"
                  className="h-9"
                  value={paymentSettings.processingFee}
                  onChange={(e) =>
                    setPaymentSettings({
                      ...paymentSettings,
                      processingFee: e.target.value,
                    })
                  }
                  placeholder="2.5"
                />
              </div>
            </div>
          </div>

          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-xs text-green-800">
              <strong>Tip:</strong> Always use test API keys during development.
              Switch to live keys only when you're ready to accept real
              payments.
            </p>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSavePayment} size="sm" className="h-9">
              <FaSave className="mr-2 h-3 w-3" />
              Save Changes
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
