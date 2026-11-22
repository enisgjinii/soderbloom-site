import Link from "next/link";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="container-x py-24 text-center">
        <p className="eyebrow">404</p>
        <h1 className="h1 mt-3">That page isn’t on this dock.</h1>
        <p className="lead mx-auto mt-5">The link may be old or mistyped. Try one of these instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">Home</Link>
          <Link href="/dock-configurator" className="btn btn-secondary">Build your dock</Link>
          <Link href="/docks" className="btn btn-secondary">Docks</Link>
          <Link href="/dealers" className="btn btn-secondary">Dealers</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
