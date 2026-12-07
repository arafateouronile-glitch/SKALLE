"use client";

import { usePathname } from "next/navigation";

export function CmoAccessGate({
  hasCmoAccess,
  children,
  fallback,
}: {
  hasCmoAccess: boolean;
  children: React.ReactNode;
  fallback: React.ReactNode;
}) {
  const pathname = usePathname();
  const isSettingsPage = pathname.includes("/marketing-os/settings");

  if (!hasCmoAccess && !isSettingsPage) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
