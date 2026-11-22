"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center" role="alert">
      <h1 className="h2">The dock builder hit a problem.</h1>
      <p className="lead mx-auto mt-4">Your saved designs are safe in this browser. Reload the builder to continue.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button className="btn btn-primary" onClick={reset}>Reload builder</button>
        <Link href="/docks" className="btn btn-secondary">Dock overview</Link>
      </div>
    </div>
  );
}
