import { useState } from "react";
import { useChainmail } from "@/lib/context/ChainmailContext";
import { BuyEmail, GeneratePgpKey, ListingInformation } from "@/lib/components";
import { useParams } from "react-router-dom";
import { useListingById } from "@/lib/hooks/useListingById";

export default function Listing() {
  const params = useParams();
  const chainmail = useChainmail();
  const listing = useListingById(chainmail?.activeListings, params.id);
  const [keys, setKeys] = useState<PGPKeyPair>({
    privateKey: "",
    publicKey: "",
  });

  if (!listing) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-10 flex flex-col gap-10">
      <ListingInformation listing={listing} />
      <GeneratePgpKey
        listingId={Number(listing.id)}
        keys={keys}
        setKeys={setKeys}
      />
      <BuyEmail
        listingId={listing.id}
        listingPrice={listing.price}
        pgpPublicKey={keys.publicKey}
      />
    </div>
  );
}
