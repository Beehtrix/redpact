import type { Read, Write } from "./resource";

// The demo build (VITE_API=mock) runs on sample data; the import is dynamic so
// the runtime's own build carries none of it.
export async function appProps(api: string | undefined): Promise<{ read?: Read; write?: Write }> {
  if (api !== "mock") {
    return {};
  }
  const { sampleRead, sampleWrite } = await import("./sample-data");
  return { read: sampleRead, write: sampleWrite };
}
