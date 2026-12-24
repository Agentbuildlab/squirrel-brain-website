import type { Metadata } from "next";
import { TAKE_TOKEN_SCRIPT } from "@/lib/upload-page.mjs";
import UploadScreen from "./upload-screen";

// Not prerendered, so no cache holds a copy of this page.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add your photo",
  robots: { index: false, follow: false },
  alternates: { canonical: "/upload" },
};

export default function UploadPage() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: TAKE_TOKEN_SCRIPT }} />
      <UploadScreen />
    </>
  );
}
