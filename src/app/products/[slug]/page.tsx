import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  GraduationCap,
  Pill,
  Users,
  Briefcase,
  Boxes,
  Calculator,
  Utensils,
  Hotel,
  Dumbbell,
  ShoppingCart,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  ChevronLeft,
  Share2,
  Calendar,
  Send,
} from "lucide-react";
import { PRODUCT_ITEMS, ProductItem } from "@/data/products";
import { CmsPageRenderer } from "@/components/cms/CmsPageRenderer";
import { getCmsPageBySlug } from "@/lib/cms-db";

export const dynamic = "force-dynamic";

const ICON_MAP: Record<string, any> = {
  GraduationCap,
  Pill,
  Users,
  Briefcase,
  Boxes,
  Calculator,
  Utensils,
  Hotel,
  Dumbbell,
  ShoppingCart,
  BookOpen,
};

export async function generateStaticParams() {
  return PRODUCT_ITEMS.map((item) => ({
    slug: item.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cmsPage = await getCmsPageBySlug("products", slug);
  if (cmsPage) {
    if (cmsPage.status !== "published") {
      return { title: "Product Not Found | XPERT WEB SOLUTION", description: "This page is not published." };
    }
    return {
      title: cmsPage.meta_title || `${cmsPage.title} | XPERT WEB SOLUTION`,
      description: cmsPage.meta_description || cmsPage.short_description || "",
      keywords: cmsPage.seo_keywords || undefined,
      alternates: { canonical: cmsPage.canonical_url || `https://www.xpertwebsolution.com/products/${slug}` },
      openGraph: {
        title: cmsPage.og_title || cmsPage.meta_title || cmsPage.title,
        description: cmsPage.og_description || cmsPage.meta_description || cmsPage.short_description || "",
        images: cmsPage.og_image ? [cmsPage.og_image] : undefined,
      },
    };
  }

  const product = PRODUCT_ITEMS.find((p) => p.id === slug);

  if (!product) {
    return {
      title: "Product Not Found | XPERT WEB SOLUTION",
      description: "The requested enterprise software product could not be found.",
    };
  }

  const url = `https://www.xpertwebsolution.com/products/${product.id}`;
  const title = `${product.title} | XPERT WEB SOLUTION`;
  const description = `${product.shortDesc} Custom enterprise software engineered by XPERT WEB SOLUTION.`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: "XPERT WEB SOLUTION",
      title,
      description,
      images: [
        {
          url: "/images/product-suite.png",
          width: 1200,
          height: 630,
          alt: `${product.title} — XPERT WEB SOLUTION`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/product-suite.png"],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cmsPage = await getCmsPageBySlug("products", slug);
  if (cmsPage) {
    if (cmsPage.status !== "published") {
      notFound();
    }
    return <CmsPageRenderer page={cmsPage} />;
  }

  const product = PRODUCT_ITEMS.find((p) => p.id === slug);

  if (!product) {
    notFound();
  }

  const IconComponent = ICON_MAP[product.iconName] || Boxes;
  const otherProducts = PRODUCT_ITEMS.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-slate-900 pt-8 pb-20">
      {/* Top Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to All Enterprise Products</span>
        </Link>
      </div>

      {/* Main Product Hero */}
      <section className="relative overflow-hidden py-12 lg:py-16 border-y border-slate-200 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider font-mono">
                  {product.category}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-xs bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Enterprise Ready</span>
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                {product.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
                {product.shortDesc}
              </p>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link
                  href={product.demoUrl}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02]"
                >
                  <Send className="w-4 h-4" />
                  <span>Request Live Interactive Demo</span>
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-all"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Schedule Architecture Discovery</span>
                </Link>
              </div>
            </div>

            {/* Icon Graphic Visual */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-2xl shadow-blue-500/20">
                <IconComponent className="w-24 h-24" />
                <div className="absolute -bottom-3 -right-3 bg-white p-3 rounded-2xl shadow-lg border border-slate-100">
                  <Sparkles className="w-6 h-6 text-amber-500" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features & Architecture Specifications */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest font-mono">
              Engineered Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Key Features & Production Modules
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              All modules are designed for high-concurrency workloads, strict data security, and seamless API interoperability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {product.features.map((feature, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 transition-all duration-300 group shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center font-bold font-mono text-sm mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  0{idx + 1}
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feature}</span>
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mt-2">
                  Fully customizable module adapted to your organization's exact internal workflows and compliance requirements.
                </p>
              </div>
            ))}
          </div>

          {/* Social Share Callout */}
          <div className="mt-16 p-8 rounded-3xl bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-blue-400 font-bold block mb-1">
                Share this Solution
              </span>
              <h3 className="text-xl font-bold">Know an organization that needs {product.title}?</h3>
              <p className="text-slate-400 text-xs mt-1">
                Share this dedicated product page directly on LinkedIn, WhatsApp, or Twitter.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://www.xpertwebsolution.com/products/${product.id}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share on LinkedIn</span>
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Check out ${product.title} by XPERT WEB SOLUTION: https://www.xpertwebsolution.com/products/${product.id}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 transition-colors"
              >
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Related Products */}
          <div className="mt-20">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Explore Other Enterprise Platforms</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {otherProducts.map((other) => (
                <Link
                  key={other.id}
                  href={`/products/${other.id}`}
                  className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-500 hover:shadow-lg transition-all group flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-blue-600">
                      {other.category}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1 group-hover:text-blue-600 transition-colors">
                      {other.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {other.shortDesc}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600">
                    <span>View Specifications</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
