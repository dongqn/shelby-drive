import { Account, Ed25519PrivateKey, Network } from "@aptos-labs/ts-sdk";
import { ShelbyClient } from "@shelby-protocol/sdk/browser";

export function getServerShelbyClient() {
  const apiKey = process.env.SHELBY_API_KEY ?? process.env.NEXT_PUBLIC_SHELBY_API_KEY;

  if (!apiKey) {
    throw new Error("Missing SHELBY_API_KEY");
  }

  return new ShelbyClient({
    network: Network.TESTNET,
    apiKey,
  });
}

export function getShelbySigner() {
  const privateKeyValue = process.env.SHELBY_PRIVATE_KEY;

  if (!privateKeyValue) {
    throw new Error("Missing SHELBY_PRIVATE_KEY");
  }

  const privateKey = new Ed25519PrivateKey(privateKeyValue);
  return Account.fromPrivateKey({ privateKey });
}

export function getDefaultExpirationMicros(days = 7) {
  return Date.now() * 1000 + days * 24 * 60 * 60 * 1_000_000;
}
