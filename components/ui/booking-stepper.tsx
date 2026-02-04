"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  id: number;
  title: string;
  description?: string;
}

interface BookingStepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

export function BookingStepper({
  steps,
  currentStep,
  className,
}: BookingStepperProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const isLast = index === steps.length - 1;

          return (
            <div
              key={step.id}
              className={cn("flex items-center", !isLast && "flex-1")}
            >
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-200",
                    isCompleted && "bg-green-500 text-white",
                    isCurrent &&
                      "bg-cambodia-600 text-white ring-4 ring-cambodia-100",
                    !isCompleted && !isCurrent && "bg-gray-100 text-gray-400"
                  )}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : step.id}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={cn(
                      "text-xs font-medium",
                      isCurrent && "text-cambodia-600",
                      isCompleted && "text-green-600",
                      !isCompleted && !isCurrent && "text-gray-400"
                    )}
                  >
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Connector Line */}
              {!isLast && (
                <div className="flex-1 mx-3 mt-[-24px]">
                  <div
                    className={cn(
                      "h-0.5 transition-all duration-200",
                      isCompleted ? "bg-green-500" : "bg-gray-200"
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Compact horizontal stepper for mobile/inline use
export function BookingStepperCompact({
  steps,
  currentStep,
  className,
}: BookingStepperProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {steps.map((step, index) => {
        const isCompleted = currentStep > step.id;
        const isCurrent = currentStep === step.id;
        const isLast = index === steps.length - 1;

        return (
          <div key={step.id} className="flex items-center gap-2">
            <div
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all",
                isCompleted && "bg-green-500 text-white",
                isCurrent && "bg-cambodia-600 text-white",
                !isCompleted && !isCurrent && "bg-gray-200 text-gray-500"
              )}
            >
              {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.id}
            </div>
            <span
              className={cn(
                "text-sm font-medium hidden sm:inline",
                isCurrent && "text-cambodia-600",
                isCompleted && "text-green-600",
                !isCompleted && !isCurrent && "text-gray-400"
              )}
            >
              {step.title}
            </span>
            {!isLast && (
              <div
                className={cn(
                  "w-8 h-0.5",
                  isCompleted ? "bg-green-500" : "bg-gray-200"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
