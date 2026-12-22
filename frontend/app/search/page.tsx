import { Suspense } from "react";
import SearchResults from "./SearchResults";

export const metadata = { title: "Search trips" };

// useSearchParams() in the client component needs a Suspense boundary
export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchResults />
    </Suspense>
  );
}
