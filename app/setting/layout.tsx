import { ReactNode } from "react";

interface SettingLayoutProps {
  children: ReactNode;
}

export default function SettingLayout({ children }: SettingLayoutProps) {
  return <div className="min-h-screen bg-background">{children}</div>;
}
