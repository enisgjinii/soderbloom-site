"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="h2 mt-3">We couldn’t load this page.</h1>
      <p className="lead mx-auto mt-4">Please try again. If it keeps happening, call (218) 644-3392.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button className="btn btn-primary" onClick={reset}>Try again</button>
        <Link href="/" className="btn btn-secondary">Home</Link>
      </div>
    </div>
  );
}
