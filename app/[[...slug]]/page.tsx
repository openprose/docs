import { getPageImage, getPageMarkdownUrl, source } from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { gitConfig } from "@/lib/shared";
import { buildPageMetadata } from "@/lib/canonical";

export default async function Page(props: PageProps<"/[[...slug]]">) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page).url;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>
        <BrandedTitle title={page.data.title} />
      </DocsTitle>
      <DocsDescription className="mb-0">
        {page.data.description}
      </DocsDescription>
      <div className="flex flex-row gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/content/docs/${page.path}`}
        />
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            // this allows you to link to other pages with relative file paths
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

function BrandedTitle({ title }: { title: string }) {
  const brand = "OpenProse";
  const index = title.indexOf(brand);

  if (index === -1) return title;

  const before = title.slice(0, index);
  const after = title.slice(index + brand.length);

  return (
    <span className="op-doc-title">
      {before}
      <span className="op-doc-title-brand" aria-label={brand}>
        <span>Open</span>
        <span>Prose</span>
      </span>
      {after}
    </span>
  );
}

// Every docs page is known at build time, so an unknown slug 404s without
// rendering or writing a cache entry. Otherwise every path a scanner tries is
// rendered and persisted to disk, and because Next decodes the slug before
// keying the cache, an encoded probe such as /robots%2Etxt can overwrite the
// /robots.txt route's entry ("app-route received invalid cache entry
// APP_PAGE"). proxy.ts also turns encoded paths away before routing.
export const dynamicParams = false;

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: {
        url: getPageImage(page).url,
        width: 1200,
        height: 630,
        alt: "OpenProse. docs.prose.md: Documentation for the Prose language.",
      },
    },
    ...buildPageMetadata(page.url),
  };
}
