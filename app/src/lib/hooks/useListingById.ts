import { useEffect, useState } from "react";

export function useListingById(
  listings: readonly ListingData[] | undefined,
  id: string | undefined
) {
  const [listing, setListing] = useState<ListingData | undefined>(undefined);

  useEffect(() => {
    setListing(listings?.find((candidate) => `${candidate.id}` === id));
  }, [listings, id]);

  return listing;
}
