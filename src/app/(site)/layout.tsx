import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MotionRoot } from "@/components/motion/MotionRoot";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only-focusable btn btn-primary fixed left-3 top-3 z-[100]">Skip to content</a>
      <MotionRoot />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
