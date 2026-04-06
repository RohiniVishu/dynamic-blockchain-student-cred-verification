"use client";

import { Wallet, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Props = {
  address: string;
  connected: boolean;
  chainId: number | null;
  targetChainId: number;
  networkReady: boolean;
  isCorrectNetwork: boolean;
  loading: boolean;
  switchLoading: boolean;
  error?: string;
  onConnect: () => void;
  onSwitchNetwork: () => void;
};

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletPanel({
  address,
  connected,
  chainId,
  targetChainId,
  networkReady,
  isCorrectNetwork,
  loading,
  switchLoading,
  error,
  onConnect,
  onSwitchNetwork,
}: Props) {
  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2 text-slate-100">
        <Wallet size={18} />
        <h3 className="text-base font-semibold">Wallet Connection</h3>
      </div>
      {connected ? (
        <div className="space-y-2">
          <p className="text-sm text-slate-400">Connected wallet</p>
          <p className="font-mono text-sm text-slate-100">{shortenAddress(address)}</p>
          {isCorrectNetwork ? (
            <p className="text-sm text-emerald-300">✓ Network ready for issuing certificates</p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-slate-500">
                Current Chain: {chainId ?? "Unknown"} | Required: {targetChainId}
              </p>
              {error && (
                <p className="flex items-center gap-2 text-sm text-rose-300">
                  <AlertTriangle size={14} />
                  {error}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-slate-300">Connect your university wallet to issue and manage records.</p>
      )}
      {!connected ? (
        <Button onClick={onConnect} disabled={loading}>
          {loading ? "Connecting..." : "Connect MetaMask"}
        </Button>
      ) : !networkReady ? (
        <Button onClick={onSwitchNetwork} disabled={switchLoading} variant="secondary">
          {switchLoading ? "Switching..." : "Switch to Polygon"}
        </Button>
      ) : null}
    </Card>
  );
}
