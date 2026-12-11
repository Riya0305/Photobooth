import type { Metadata } from "next";
import Gallery from "@/components/Gallery";

export const metadata: Metadata = { title: "Gallery · Booth for Two" };

export default function GalleryPage() {
  return <Gallery />;
}
