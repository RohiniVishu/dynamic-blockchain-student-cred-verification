"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  connectWallet,
  getChainId,
  getTargetPolygonChainId,
  hasMetaMask,
  isOnPolygonNetwork,
  switchToPolygonNetwork,
} from "@/services/blockchain";
import { toFriendlyError } from "@/utils/messages";

export function useWallet() {
  const [address, setAddress] = useState<string>("");
  const [chainId, setChainId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [switchingNetwork, setSwitchingNetwork] = useState(false);
  const [error, setError] = useState<string>("");

  const isConnected = useMemo(() => Boolean(address), [address]);

  const refreshChain = useCallback(async () => {
    try {
      const current = await getChainId();
      setChainId(current);
    } catch {
      setChainId(null);
    }
  }, []);

  const connect = useCallback(async () => {
    if (!hasMetaMask()) {
      setError("MetaMask is required for admin actions.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const account = await connectWallet();
      if (!account) {
        throw new Error("No account was returned by MetaMask.");
      }
      setAddress(account);
      await refreshChain();
    } catch (err) {
      setError(toFriendlyError(err, "Unable to connect wallet."));
    } finally {
      setLoading(false);
    }
  }, [refreshChain]);

  const switchNetwork = useCallback(async () => {
    if (!hasMetaMask()) {
      setError("MetaMask is required for admin actions.");
      return;
    }

    setSwitchingNetwork(true);
    setError("");
    try {
      await switchToPolygonNetwork();
      await refreshChain();
    } catch (err) {
      setError(toFriendlyError(err, "Unable to switch network in MetaMask."));
    } finally {
      setSwitchingNetwork(false);
    }
  }, [refreshChain]);

  useEffect(() => {
    if (!hasMetaMask()) {
      return;
    }

    void refreshChain();

    const provider = window.ethereum;
    if (!provider) {
      return;
    }

    const onAccountsChanged = (...args: unknown[]) => {
      const accounts = args[0];
      if (Array.isArray(accounts)) {
        const nextAddress = typeof accounts[0] === "string" ? accounts[0] : "";
        setAddress(nextAddress);
      }
    };

    const onChainChanged = () => {
      void refreshChain();
    };

    provider.on?.("accountsChanged", onAccountsChanged);
    provider.on?.("chainChanged", onChainChanged);

    return () => {
      provider.removeListener?.("accountsChanged", onAccountsChanged);
      provider.removeListener?.("chainChanged", onChainChanged);
    };
  }, [refreshChain]);

  // Single source of truth: compute network status from chainId
  // Ensure chainId is treated as a number before comparison
  const parsedChainId = typeof chainId === "string" ? parseInt(chainId, 16) : chainId;
  const isCorrectNetwork = parsedChainId === 137 || parsedChainId === 80002;
  const networkReady = isConnected && isCorrectNetwork;

  return {
    address,
    chainId: parsedChainId,
    targetChainId: getTargetPolygonChainId(),
    loading,
    switchingNetwork,
    error: isConnected && !isCorrectNetwork ? "Please switch MetaMask to Polygon network." : error,
    isConnected,
    networkReady,
    isCorrectNetwork,
    connect,
    switchNetwork,
    checkPolygon: isOnPolygonNetwork,
  };
}
