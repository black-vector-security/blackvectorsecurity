import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileCta } from "@/components/layout/MobileCta";
import { MotionProvider, SiteMotion } from "@/components/animations";
import { getCatalogue } from "@/lib/content";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const { services, industries } = await getCatalogue();
  return (
    <MotionProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:p-3 focus:text-black">Skip to content</a>
      <SiteMotion />
      <Header services={services.map((s) => ({ title: s.title, slug: s.slug }))} industries={industries.map((i) => ({ title: i.title, slug: i.slug }))} />
      <main id="main">{children}</main>
      <Footer />
      <MobileCta />
    </MotionProvider>
  );
}
