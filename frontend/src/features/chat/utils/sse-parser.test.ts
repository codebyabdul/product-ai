import { describe, it, expect, vi } from "vitest";
import { parseSSEStream } from "./sse-parser";

describe("parseSSEStream", () => {
  it("buffers split packets and fires typed onToken callbacks", async () => {
    const onToken = vi.fn();
    const onDone = vi.fn();

    // Create a mock stream with fragmented chunks
    const chunks = [
      new TextEncoder().encode("event: token\ndata: {\"text\":\"Hello \"}\n\n"),
      new TextEncoder().encode("event: token\nda"), // Split across network packet
      new TextEncoder().encode("ta: {\"text\":\"World\"}\n\n"),
      new TextEncoder().encode("event: done\ndata: {\"conversation_id\":\"c1\"}\n\n"),
    ];

    let index = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (index < chunks.length) {
          controller.enqueue(chunks[index++]);
        } else {
          controller.close();
        }
      },
    });

    await parseSSEStream(stream, { onToken, onDone });

    expect(onToken).toHaveBeenCalledTimes(2);
    expect(onToken).toHaveBeenNthCalledWith(1, { text: "Hello " });
    expect(onToken).toHaveBeenNthCalledWith(2, { text: "World" });
    expect(onDone).toHaveBeenCalledWith({ conversation_id: "c1" });
  });

  it("handles status, products, and genui events correctly", async () => {
    const onStatus = vi.fn();
    const onProducts = vi.fn();
    const onGenUI = vi.fn();

    const raw = [
      "event: status\ndata: {\"status\":\"searching_products\"}\n\n",
      "event: products\ndata: {\"items\":[{\"id\":\"p1\",\"name\":\"Test Product\"}]}\n\n",
      "event: genui\ndata: {\"components\":[{\"id\":\"g1\",\"type\":\"product_card\",\"data\":{\"product_id\":\"p1\"}}]}\n\n",
    ].join("");

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(raw));
        controller.close();
      },
    });

    await parseSSEStream(stream, { onStatus, onProducts, onGenUI });

    expect(onStatus).toHaveBeenCalledWith({ status: "searching_products" });
    expect(onProducts).toHaveBeenCalledWith({ items: [{ id: "p1", name: "Test Product" }] });
    expect(onGenUI).toHaveBeenCalledWith({
      components: [{ id: "g1", type: "product_card", data: { product_id: "p1" } }],
    });
  });

  it("handles AbortSignal gracefully without throwing", async () => {
    const controller = new AbortController();
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(new TextEncoder().encode("event: token\ndata: {\"text\":\"test\"}\n\n"));
      },
    });

    controller.abort();
    await expect(parseSSEStream(stream, {}, controller.signal)).resolves.not.toThrow();
  });
});
