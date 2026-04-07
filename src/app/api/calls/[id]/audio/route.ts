import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import type { NextRequest } from "next/server";

import { getCallById } from "@/lib/call-store";

export const runtime = "nodejs";

interface AudioRouteProps {
  params: Promise<{
    id: string;
  }>;
}

function toWebStream(stream: ReturnType<typeof createReadStream>): ReadableStream {
  return Readable.toWeb(stream) as ReadableStream;
}

export async function GET(request: NextRequest, { params }: AudioRouteProps) {
  const { id } = await params;
  const call = await getCallById(id);

  if (!call) {
    return new Response("Call not found.", { status: 404 });
  }

  const absolutePath = path.join(/* turbopackIgnore: true */ process.cwd(), call.storagePath);

  try {
    const fileStats = await stat(absolutePath);
    const rangeHeader = request.headers.get("range");

    if (rangeHeader) {
      const [rawStart, rawEnd] = rangeHeader.replace("bytes=", "").split("-");
      let start = Number.parseInt(rawStart, 10);
      let end = rawEnd ? Number.parseInt(rawEnd, 10) : fileStats.size - 1;

      if (Number.isNaN(start)) {
        start = 0;
      }

      if (Number.isNaN(end) || end >= fileStats.size) {
        end = fileStats.size - 1;
      }

      if (start > end || start >= fileStats.size) {
        return new Response("Invalid range.", {
          status: 416,
          headers: {
            "Content-Range": `bytes */${fileStats.size}`,
          },
        });
      }

      const stream = createReadStream(absolutePath, { start, end });

      return new Response(toWebStream(stream), {
        status: 206,
        headers: {
          "Accept-Ranges": "bytes",
          "Cache-Control": "no-store",
          "Content-Length": String(end - start + 1),
          "Content-Range": `bytes ${start}-${end}/${fileStats.size}`,
          "Content-Type": call.mimeType,
        },
      });
    }

    const stream = createReadStream(absolutePath);

    return new Response(toWebStream(stream), {
      headers: {
        "Accept-Ranges": "bytes",
        "Cache-Control": "no-store",
        "Content-Length": String(fileStats.size),
        "Content-Type": call.mimeType,
      },
    });
  } catch {
    return new Response("Audio file not found.", { status: 404 });
  }
}
