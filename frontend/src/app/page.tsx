import { HomeHero } from "@/components/home/home-hero";
import { HomeIntro } from "@/components/home/home-intro";
import { HomeFeatured } from "@/components/home/home-featured";
import { HomeNewsletter } from "@/components/home/home-newsletter";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeIntro />
      <HomeFeatured />
      <HomeNewsletter />
    </>
  );
}
