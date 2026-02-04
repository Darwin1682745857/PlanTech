"use client";

import { Shield, Clock, RefreshCw, AlertCircle, CheckCircle2, XCircle } from "lucide-react";

interface CancellationPolicyProps {
  type?: "flexible" | "moderate" | "strict";
  className?: string;
  compact?: boolean;
}

const policies = {
  flexible: {
    title: "Free Cancellation",
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    icon: CheckCircle2,
    rules: [
      { time: "24+ hours before", refund: "100% refund", highlight: true },
      { time: "12-24 hours before", refund: "50% refund", highlight: false },
      { time: "Less than 12 hours", refund: "No refund", highlight: false },
    ],
    description: "Full refund if cancelled at least 24 hours before the start time.",
  },
  moderate: {
    title: "Moderate Cancellation",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    icon: Clock,
    rules: [
      { time: "7+ days before", refund: "100% refund", highlight: true },
      { time: "3-7 days before", refund: "50% refund", highlight: false },
      { time: "Less than 3 days", refund: "No refund", highlight: false },
    ],
    description: "Full refund if cancelled at least 7 days before the start date.",
  },
  strict: {
    title: "Strict Cancellation",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: AlertCircle,
    rules: [
      { time: "14+ days before", refund: "50% refund", highlight: true },
      { time: "7-14 days before", refund: "25% refund", highlight: false },
      { time: "Less than 7 days", refund: "No refund", highlight: false },
    ],
    description: "50% refund if cancelled at least 14 days before the start date.",
  },
};

export function CancellationPolicy({ 
  type = "flexible", 
  className = "", 
  compact = false 
}: CancellationPolicyProps) {
  const policy = policies[type];
  const Icon = policy.icon;

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className={`p-1.5 rounded-full ${policy.bgColor}`}>
          <Icon className={`w-4 h-4 ${policy.color}`} />
        </div>
        <div>
          <span className={`text-sm font-medium ${policy.color}`}>{policy.title}</span>
          <p className="text-xs text-gray-500">{policy.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border ${policy.borderColor} overflow-hidden ${className}`}>
      <div className={`px-4 py-3 ${policy.bgColor} flex items-center gap-3`}>
        <div className={`p-2 rounded-full bg-white`}>
          <Icon className={`w-5 h-5 ${policy.color}`} />
        </div>
        <div>
          <h4 className={`font-semibold ${policy.color}`}>{policy.title}</h4>
          <p className="text-sm text-gray-600">{policy.description}</p>
        </div>
      </div>

      <div className="p-4 bg-white">
        <h5 className="text-sm font-medium text-gray-700 mb-3">Refund Schedule</h5>
        <div className="space-y-2">
          {policy.rules.map((rule, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-3 rounded-lg ${
                rule.highlight ? "bg-gray-50" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                {rule.refund === "No refund" ? (
                  <XCircle className="w-4 h-4 text-gray-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                )}
                <span className="text-sm text-gray-600">{rule.time}</span>
              </div>
              <span className={`text-sm font-medium ${
                rule.refund === "No refund" ? "text-gray-400" : "text-gray-900"
              }`}>
                {rule.refund}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-start gap-2 text-xs text-gray-500">
            <Shield className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <p>
              All cancellations must be made through your account or by contacting our support team.
              Refunds are processed within 5-10 business days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
