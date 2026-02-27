import { ethers } from "ethers";
import { createZGComputeNetworkBroker } from "@0glabs/0g-serving-broker";

export type ZGBroker = Awaited<ReturnType<typeof createZGComputeNetworkBroker>>;

let brokerInstance: ZGBroker | null = null;

export async function getZGBroker(): Promise<ZGBroker> {
  if (brokerInstance) return brokerInstance;

  const rpcUrl = process.env.ZG_RPC_URL || "https://evmrpc-testnet.0g.ai";
  const privateKey = process.env.ZG_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error(
      "ZG_PRIVATE_KEY environment variable is required. " +
        "Set it to your wallet private key with 0G tokens."
    );
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  brokerInstance = await createZGComputeNetworkBroker(wallet);

  return brokerInstance;
}

export interface ServiceInfo {
  providerAddress: string;
  endpoint: string;
  model: string;
  serviceType: string;
}

export async function discoverServices(
  broker: ZGBroker
): Promise<ServiceInfo[]> {
  const services = await broker.inference.listService();
  return services.map((s) => ({
    providerAddress: String(s.provider ?? ""),
    endpoint: String(s.url ?? ""),
    model: String(s.model ?? ""),
    serviceType: String(s.serviceType ?? "chat"),
  }));
}

export async function findLLMService(
  broker: ZGBroker
): Promise<ServiceInfo | null> {
  const services = await discoverServices(broker);
  return (
    services.find(
      (s) =>
        s.serviceType === "chat" ||
        s.model.toLowerCase().includes("llama") ||
        s.model.toLowerCase().includes("gpt") ||
        s.model.toLowerCase().includes("mistral") ||
        s.model.toLowerCase().includes("qwen")
    ) ?? services[0] ?? null
  );
}

export async function findImageService(
  broker: ZGBroker
): Promise<ServiceInfo | null> {
  const services = await discoverServices(broker);
  return (
    services.find(
      (s) =>
        s.serviceType === "image" ||
        s.serviceType === "text-to-image" ||
        s.model.toLowerCase().includes("stable") ||
        s.model.toLowerCase().includes("flux") ||
        s.model.toLowerCase().includes("dall")
    ) ?? null
  );
}

export async function chatCompletion(
  broker: ZGBroker,
  service: ServiceInfo,
  messages: Array<{ role: string; content: string }>,
  options: { temperature?: number; max_tokens?: number } = {}
): Promise<string> {
  await broker.inference.acknowledgeProviderSigner(service.providerAddress);
  const headers = await broker.inference.getRequestHeaders(
    service.providerAddress
  );

  const response = await fetch(`${service.endpoint}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({
      model: service.model,
      messages,
      temperature: options.temperature ?? 0.8,
      max_tokens: options.max_tokens ?? 2000,
    }),
  });

  if (!response.ok) {
    throw new Error(`0G inference failed: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "";
}

export async function generateImage(
  broker: ZGBroker,
  service: ServiceInfo,
  prompt: string,
  options: { width?: number; height?: number } = {}
): Promise<Buffer> {
  await broker.inference.acknowledgeProviderSigner(service.providerAddress);
  const headers = await broker.inference.getRequestHeaders(
    service.providerAddress
  );

  const response = await fetch(`${service.endpoint}/images/generations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({
      model: service.model,
      prompt,
      n: 1,
      size: `${options.width ?? 768}x${options.height ?? 512}`,
      response_format: "b64_json",
    }),
  });

  if (!response.ok) {
    throw new Error(`0G image generation failed: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Error("No image data in response");
  return Buffer.from(b64, "base64");
}
