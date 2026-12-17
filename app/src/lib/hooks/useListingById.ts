import { useMemo } from "react";

export function useListingById(
  listings: readonly ListingData[] | undefined,
  id: string | undefined
) {
  return useMemo(
    () => listings?.find((candidate) => `${candidate.id}` === id),
    [listings, id]
  );
}
