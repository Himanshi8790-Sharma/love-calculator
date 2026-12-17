import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import { SiteShell } from "@/components/layout/SiteShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGlobalSeoSettings } from "@/lib/cms";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-poppins",
});

export async function generateMetadata(): Promise<Metadata> {
  const globalSeo = await getGlobalSeoSettings();

  return {
    metadataBase: new URL(globalSeo.canonicalBaseUrl),
    title: globalSeo.defaultSeoTitle,
    description: globalSeo.defaultMetaDescription,
    ...(globalSeo.googleVerification
      ? { verification: { google: globalSeo.googleVerification } }
      : {}),
    icons: {
      icon: globalSeo.favicon || "/favicon.ico",
      shortcut: globalSeo.favicon || "/favicon.ico",
      apple: "/favicon.png",
    },
    openGraph: {
      siteName: globalSeo.siteName,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: globalSeo.defaultOgImage,
          width: 1200,
          height: 675,
          alt: globalSeo.siteName,
        },
      ],
    },
    twitter: {
      card:
        globalSeo.twitterCard === "summary" ? "summary" : "summary_large_image",
      ...(globalSeo.twitterHandle ? { site: globalSeo.twitterHandle } : {}),
      images: [globalSeo.defaultOgImage],
    },
  };
}

function tryParseJsonObject(raw: string | null): Record<string, unknown> | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globalSeo = await getGlobalSeoSettings();
  const orgJson =
    tryParseJsonObject(globalSeo.organizationSchemaJson) ??
    buildOrganizationJsonLd();
  const webJson =
    tryParseJsonObject(globalSeo.websiteSchemaJson) ?? buildWebSiteJsonLd();

  const ga4Id =
    globalSeo.ga4MeasurementId &&
    /^G-[A-Z0-9]+$/i.test(globalSeo.ga4MeasurementId.trim())
      ? globalSeo.ga4MeasurementId.trim()
      : "";

  return (
    <html lang="en" data-scroll-behavior="smooth" className={poppins.variable}>
      <body>
        {ga4Id && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`}
            </Script>
          </>
        )}
        <JsonLd data={[orgJson, webJson]} />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
