import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPageImage, source } from "@/lib/source";
import { notFound } from "next/navigation";

export const revalidate = false;

// Every image is generated at build time, one per docs page. Without this,
// any other path the pattern matches (say /og/setup/anything.png) is rendered
// on demand and stored on disk under the requested name, and Next never
// evicts those files.
export const dynamicParams = false;

// Every page shares the site's OpenProse card (1200 x 630): the address on
// the beam and one line about the docs beneath it. It is a fixed image from
// the OpenProse brand set; replace app/og/card.png rather than drawing here.
const card = readFile(path.join(process.cwd(), "app/og/card.png"));

export async function GET(
  _req: Request,
  { params }: RouteContext<"/og/[...slug]">,
) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return new Response(new Uint8Array(await card), {
    headers: { "Content-Type": "image/png" },
  });
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImage(page).segments,
  }));
}
