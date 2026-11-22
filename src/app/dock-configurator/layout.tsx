import { Header } from "@/components/site/Header";

export default function ConfiguratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
    </>
  );
}
