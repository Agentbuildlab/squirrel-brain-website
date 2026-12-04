import { APP_STORE_URL } from "@/lib/config";

interface AppStoreButtonProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const HEIGHT: Record<NonNullable<AppStoreButtonProps["size"]>, number> = {
  sm: 32,
  md: 40,
  lg: 48,
};

/**
 * Official Apple "Download on the App Store" black badge.
 * Artwork is Apple's US-UK RGB badge (unmodified). Links to the live listing.
 */
export default function AppStoreButton({ className = "", size = "md" }: AppStoreButtonProps) {
  const height = HEIGHT[size];
  const width = Math.round(height * (119.66407 / 40));

  return (
    <a
      href={APP_STORE_URL}
      className={`inline-block hover:opacity-90 active:scale-[0.98] transition-all ${className}`}
      aria-label="Download on the App Store"
    >
      {/* Official badge artwork — do not restyle the mark itself. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/badges/download-on-the-app-store.svg"
        alt="Download on the App Store"
        width={width}
        height={height}
        style={{ height, width: "auto", display: "block" }}
      />
    </a>
  );
}
