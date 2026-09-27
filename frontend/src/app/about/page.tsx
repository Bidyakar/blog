import { Metadata } from "next";
import { AboutContent } from "@/components/about/about-content";

export const metadata: Metadata = {
  title: "About — BB Blogs",
  description:
    "The genesis, philosophy, and architectural ethos of BB Blogs editorial publication.",
};

export default function AboutPage() {
  return <AboutContent />;
}
