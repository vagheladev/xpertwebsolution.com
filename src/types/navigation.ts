export type MenuVisualVariant = "default" | "violet" | "cta";

export interface CountryComparisonEntry {
  countryCode: string; // e.g. "US", "UK", "CA", "AU", "IN"
  countryName: string;
  flag: string;
  topKeywords: string[];
  searchIntentScore: number; // 0-100
  competitionLevel: "Low" | "Medium" | "High";
  recommendedHeadline: string;
  recommendedCta: string;
  smoChannelFocus: string;
  localizationNotes: string;
}

export interface MenuSeoFields {
  seoTitle: string;
  seoDescription: string;
  aiContent: string;
  keywords: string[];
  suggestions: string[];
  countryComparison: CountryComparisonEntry[];
  aiUpdatedAt?: string;
}

export interface SiteSubMenuItem extends MenuSeoFields {
  id: string;
  label: string;
  url: string;
  icon: string;
  desc: string;
  accent?: "sky" | "emerald" | "violet";
  isVisible: boolean;
  sortOrder: number;
}

export interface SiteMenuItem extends MenuSeoFields {
  id: string;
  label: string;
  translationKey?: string;
  url: string;
  icon: string;
  badge?: string | null;
  variant: MenuVisualVariant;
  dropdownHeader?: string;
  dropdownViewAllLabel?: string;
  isVisible: boolean;
  sortOrder: number;
  submenus: SiteSubMenuItem[];
}
