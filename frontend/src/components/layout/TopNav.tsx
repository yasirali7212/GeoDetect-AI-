import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { cn } from "@/utils/cn";

const NAV_ITEMS = [
  { to: "/", label: "Overview", end: true },
  { to: "/dashboard", label: "Dashboard", end: false },
  { to: "/analyze", label: "Analyze", end: false },
  { to: "/results", label: "Results", end: false },
];

export function TopNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(237,237,237,0.08)] bg-[#0f0f10]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]/60 rounded-[6px]"
          >
            <BrandMark />
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "h-8 inline-flex items-center rounded-[8px] px-3 text-[14px] font-normal transition-[color,background-color] duration-150 ease-instrument",
                    isActive
                      ? "bg-[#232325] text-[#ededed] shadow-[inset_0_1px_0_rgba(237,237,237,0.08)]"
                      : "text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b]",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden md:flex items-center">
          <Link
            to="/analyze"
            className="inline-flex h-8 items-center rounded-[8px] bg-[#ededed] px-3.5 text-[13px] font-medium text-[#0f0f10] transition-[background-color,transform] duration-150 ease-instrument hover:bg-white active:scale-[0.98]"
          >
            Analyze image
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[rgba(237,237,237,0.08)] bg-[#19191b] text-[#ededed]"
        >
          {mobileOpen ? <X className="h-4 w-4" strokeWidth={1.5} /> : <Menu className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-[rgba(237,237,237,0.08)] bg-[#0f0f10] px-6 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex h-9 items-center rounded-[8px] px-3 text-[14px]",
                    isActive
                      ? "bg-[#232325] text-[#ededed]"
                      : "text-[#a1a1a6] hover:bg-[#19191b] hover:text-[#ededed]",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 border-t border-[rgba(237,237,237,0.08)] pt-4">
            <Link
              to="/analyze"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-9 w-full items-center justify-center rounded-[8px] bg-[#ededed] px-3.5 text-[13px] font-medium text-[#0f0f10]"
            >
              Analyze image
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
