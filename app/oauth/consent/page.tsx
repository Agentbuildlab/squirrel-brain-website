import type { Metadata } from "next";
import ConsentScreen from "./consent-screen";

export const metadata: Metadata = {
  title: "Allow access",
  robots: { index: false, follow: false },
};

export default function ConsentPage() {
  return <ConsentScreen />;
}
