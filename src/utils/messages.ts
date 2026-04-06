const fallbackError = "Something went wrong. Please try again.";

export function toFriendlyError(error: unknown, fallback = fallbackError): string {
  if (typeof error === "string") {
    return error;
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    const message = (error as { message: string }).message.toLowerCase();

    if (message.includes("user rejected") || message.includes("denied")) {
      return "Action cancelled. Please approve in MetaMask to continue.";
    }

    if (message.includes("network") || message.includes("chain")) {
      return "Please switch MetaMask to Polygon network and try again.";
    }

    if (message.includes("insufficient funds")) {
      return "The connected wallet does not have enough balance for this action.";
    }

    return (error as { message: string }).message;
  }

  return fallback;
}
