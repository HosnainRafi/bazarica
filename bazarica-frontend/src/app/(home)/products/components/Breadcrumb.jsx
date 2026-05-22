import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function Breadcrumb({ items }) {
  return (
    <nav
      className="
        flex items-center text-xs sm:text-sm
        text-gray-500
        mt-2 md:mt-4
        px-2 md:px-4
        max-w-[1370px] mx-auto
        whitespace-nowrap overflow-hidden
      "
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex items-center min-w-0 ">
            {/* Separator */}
            {index !== 0 && (
              <ChevronRight
                className="
                  w-3.5 h-3.5
                  mx-1.5 md:mx-2
                  text-gray-400
                  flex-shrink-0
                "
              />
            )}

            {/* Item */}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="
                  font-medium
                  hover:text-primary
                  transition-colors
                  truncate
                  max-w-[110px]
                  sm:max-w-[180px]
                  md:max-w-none
                "
              >
                {item.label}
              </Link>
            ) : (
              <span
                className="
                  font-semibold
                  text-gray-800
                  truncate
                  max-w-[140px]
                  sm:max-w-[260px]
                  md:max-w-[500px]
                  lg:max-w-[700px]
                "
              >
                {item.label}
              </span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
