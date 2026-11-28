"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LEGACY_SECTION_IDS } from "@/lib/site";

// Old section ids (e.g. /#why-learn-with-me) still land on the right section.

export default function HashScrollHandler() {
  const pathname = usePathname();

  useEffect(() => {
    // Only handle hash scrolling on the home page
    if (pathname !== "/") return;

    // Get hash from URL
    const hash = window.location.hash;
    if (!hash) return;

    // Get the target ID from the hash
    const hashId = decodeURIComponent(hash.replace("#", ""));
    const targetId = LEGACY_SECTION_IDS[hashId] ?? hashId;

    // Wait for page to be fully rendered
    const scrollToSection = () => {
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        // Calculate offset: navbar height + some padding
        const navbarOffset = 100;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navbarOffset;

        // Smooth scroll with native behavior
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    };

    // Small delay to ensure DOM is ready
    const timeoutId = setTimeout(scrollToSection, 100);

    return () => clearTimeout(timeoutId);
  }, [pathname]);

  return null;
}
