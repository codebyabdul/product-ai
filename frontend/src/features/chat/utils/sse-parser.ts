import { StreamEventName, StreamEventPayloadMap } from "../types/stream.types";

export interface SSECallbacks {
  onStatus?: (payload: StreamEventPayloadMap["status"]) => void;
  onToken?: (payload: StreamEventPayloadMap["token"]) => void;
  onProducts?: (payload: StreamEventPayloadMap["products"]) => void;
  onGenUI?: (payload: StreamEventPayloadMap["genui"]) => void;
  onSources?: (payload: StreamEventPayloadMap["sources"]) => void;
  onDone?: (payload: StreamEventPayloadMap["done"]) => void;
  onError?: (payload: StreamEventPayloadMap["error"]) => void;
}

/**
 * Robust SSE Stream Parser
 * Reads a ReadableStream<Uint8Array>, buffers split packets across network boundaries,
 * handles multiple events per chunk, and safely delivers typed callbacks.
 */
export async function parseSSEStream(
  stream: ReadableStream<Uint8Array>,
  callbacks: SSECallbacks,
  signal?: AbortSignal
): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  try {
    while (true) {
      if (signal?.aborted) {
        await reader.cancel();
        break;
      }

      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE blocks are separated by double newlines (\n\n or \r\n\r\n)
      const parts = buffer.split(/\r?\n\r?\n/);
      buffer = parts.pop() || ""; // keep incomplete tail

      for (const part of parts) {
        if (!part.trim()) continue;
        processSSEBlock(part, callbacks);
      }
    }

    // Flush remaining buffer at stream end
    if (buffer.trim()) {
      processSSEBlock(buffer, callbacks);
    }
  } catch (error: any) {
    if (signal?.aborted || error?.name === "AbortError") {
      return;
    }
    callbacks.onError?.({ error: error?.message || "Stream read failure" });
  } finally {
    reader.releaseLock();
  }
}

function processSSEBlock(block: string, callbacks: SSECallbacks) {
  const lines = block.split(/\r?\n/);
  let eventType: StreamEventName = "token";
  let dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      eventType = line.slice(6).trim() as StreamEventName;
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  const rawData = dataLines.join("\n");
  if (!rawData) return;

  try {
    const parsed = JSON.parse(rawData);

    switch (eventType) {
      case "status":
        callbacks.onStatus?.(parsed);
        break;
      case "token":
        callbacks.onToken?.(parsed);
        break;
      case "products":
        callbacks.onProducts?.(parsed);
        break;
      case "genui":
        callbacks.onGenUI?.(parsed);
        break;
      case "sources":
        callbacks.onSources?.(parsed);
        break;
      case "done":
        callbacks.onDone?.(parsed);
        break;
      case "error":
        callbacks.onError?.(parsed);
        break;
      default:
        // Unknown event type: ignore safely
        break;
    }
  } catch {
    // If data is raw text token rather than JSON
    if (eventType === "token") {
      callbacks.onToken?.({ text: rawData });
    }
  }
}
