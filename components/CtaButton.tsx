import AppStoreButton from "@/components/AppStoreButton";

interface CtaButtonProps {
  /** Ignored: public CTAs use the official App Store badge. */
  label?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function CtaButton({ className = "", size = "md" }: CtaButtonProps) {
  return <AppStoreButton className={className} size={size} />;
}
