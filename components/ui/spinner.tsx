import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
  xl: "h-12 w-12",
};

function Spinner({
  size = "md",
  className,
  ...props
}: SpinnerProps & React.ComponentProps<"svg">) {
  return (
    <Loader2
      role="status"
      aria-label="Loading"
      className={cn(
        "animate-spin text-muted-foreground  text-orange-500",
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}

function LoadingSpinner({
  size = "lg",
  text = "Loading...",
  className,
}: SpinnerProps & { text?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-8 ",
        className,
      )}
    >
      <Spinner size={size} />
      {text && (
        <p className="text-sm text-muted-foreground animate-pulse">{text}</p>
      )}
    </div>
  );
}

function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <LoadingSpinner size="xl" text="Loading..." />
    </div>
  );
}

export { Spinner, LoadingSpinner, PageSpinner };
