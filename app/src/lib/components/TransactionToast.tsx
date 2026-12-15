import React, { useEffect } from "react";
import { toast, ToastContainer, ToastOptions } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { BaseError } from "wagmi";

type TransactionToastProps = {
  isConfirmed: boolean;
  error: Error | null;
  hash: `0x${string}` | undefined;
  isConfirming: boolean;
};

const TransactionToast = ({
  isConfirmed,
  error,
  hash,
  isConfirming,
}: TransactionToastProps) => {
  const toastId = React.useRef<ReturnType<typeof toast.info> | null>(null);
  useEffect(() => {
    const handleClick = () => {
      if (hash && toastId.current !== null) {
        navigator.clipboard.writeText(hash);
        toast.update(toastId.current, {
          render: "Hash copied to clipboard!",
          type: "success",
          autoClose: 3000,
          hideProgressBar: true,
        } as ToastOptions);
      }
    };

    const submission = () =>
      (toastId.current = toast.info(
        "Transaction Submitted. Click to copy the transaction hash",
        {
          onClick: handleClick,
        }
      ));

    if (isConfirmed) {
      toast.success("Transaction Confirmed");
    } else if (error) {
      toast.error(
        error instanceof BaseError ? error.shortMessage : error.message
      );
    } else if (hash) {
      submission();
    }
  }, [hash, isConfirmed, isConfirming, error]);

  return (
    <div>
      <ToastContainer />
    </div>
  );
};

export default TransactionToast;
