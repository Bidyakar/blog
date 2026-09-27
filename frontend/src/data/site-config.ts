import { SiteConfig } from "@/types/blog";

export const siteConfig: SiteConfig = {
  name: "BB Blogs",
  shortName: "BB",
  monogram: "BB",
  tagline: "Chronicles of Purpose, Shadow, and Architectural Thought",
  description:
    "An independent editorial publication examining modern vigilance, heroic philosophy, literature, and architectural grit in the contemporary crucible.",
  navItems: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
  ],
  socialLinks: [
    { platform: "Twitter / X", href: "https://x.com" },
    { platform: "Instagram", href: "https://instagram.com" },
    { platform: "Substack", href: "https://substack.com" },
  ],
  contactEmail: "editor@bbblogs.org",
};
