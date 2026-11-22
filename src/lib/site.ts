/** Canonical origin for metadata. Override with NEXT_PUBLIC_SITE_URL when deployed. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
/** Preview/demo builds must not be indexed or compete with the real site. */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
