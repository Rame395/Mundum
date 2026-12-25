import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Command Portal | Mundum Travels",
    template: "%s | Command Portal",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-portal min-h-screen w-full bg-[#F8FBF9] font-sans text-[#1e1915] selection:bg-[#138443] selection:text-white">
      {children}
    </div>
  );
}
