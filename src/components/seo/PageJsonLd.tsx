import { canonicalUrl } from "@/lib/metadata";

type Props = {
  path: string;
  name: string;
  description?: string;
  type?: "WebPage" | "AboutPage" | "ContactPage";
};

export function PageJsonLd({ path, name, description, type = "WebPage" }: Props) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": type,
    name,
    url: canonicalUrl(path),
    isPartOf: { "@type": "WebSite", name: "Light Path Retreats", url: canonicalUrl("/") },
  };
  if (description) data.description = description;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
