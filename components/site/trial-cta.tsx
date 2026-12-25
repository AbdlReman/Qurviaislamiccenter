"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SmartLink } from "@/components/site/smart-link";

export const TRIAL_POPUP_EVENT = "ilm-open-trial";

export function openTrialPopup() {
  window.dispatchEvent(new Event(TRIAL_POPUP_EVENT));
}

export function isFreeTrialLabel(text: string): boolean {
  return /free\s*tr(?:ial|ail)/i.test(text);
}

export function TrialAwareLink({
  href,
  text,
  className,
  children,
}: {
  href?: string | null;
  text: string;
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const onCoursePage = pathname.startsWith("/quran-courses/");

  if (onCoursePage && isFreeTrialLabel(text)) {
    return (
      <button type="button" className={className} onClick={openTrialPopup}>
        {children}
      </button>
    );
  }

  return (
    <SmartLink href={href} className={className}>
      {children}
    </SmartLink>
  );
}
