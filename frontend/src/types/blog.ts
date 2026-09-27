export interface Author {
  name: string;
  role: string;
  avatar?: string;
  bio?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  content: string[];
  coverImage: string;
  category: string;
  author: Author;
  date: string;
  readTime: string;
  tags: string[];
  featured?: boolean;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  monogram: string;
  tagline: string;
  description: string;
  navItems: NavItem[];
  socialLinks: {
    platform: string;
    href: string;
  }[];
  contactEmail: string;
}
