import React from "react";
import type { Metadata } from "next";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { ProductsClient } from "./ProductsClient";
import { generateSoftwareApplicationSchema, generateBreadcrumbSchema, JsonLd } from "@/lib/seo-schema";
import { PRODUCT_ITEMS } from "@/data/products";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "products",
    locale: "en",
    path: "/products",
    fallbackTitle: "Enterprise Software Products & ERP Systems | XPERT WEB SOLUTION",
    fallbackDescription:
      "Ready-to-deploy, customizable ERP, CRM, hospital HMS, school campus suite, and pharmacy billing software platforms.",
    keywords: ["Enterprise Software Products", "School ERP", "Pharmacy Management Software", "Enterprise CRM"],
  });
}

export default function ProductsPage() {
  const productSchemas = PRODUCT_ITEMS.slice(0, 5).map((p) =>
    generateSoftwareApplicationSchema({
      name: p.title,
      description: p.shortDesc,
      url: `/products/${p.id}`,
      category: "BusinessApplication",
    })
  );
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Products", url: "/products" },
  ]);

  return (
    <>
      <JsonLd data={[...productSchemas, breadcrumbSchema]} />
      <ProductsClient />
    </>
  );
}
