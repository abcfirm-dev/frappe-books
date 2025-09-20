import type {
  BrandingCopy,
  BrandingRuntimeConfig,
} from 'branding/runtime.js';

export type BrandingTokenValues = Record<string, string | number | undefined>;

export function getBranding(): BrandingRuntimeConfig {
  return window.branding ?? branding;
}

export function interpolateBrandTemplate(
  template: string,
  extraValues: BrandingTokenValues = {}
): string {
  const brand = getBranding();
  const baseValues: BrandingTokenValues = {
    productName: brand.productName,
    shortName: brand.shortName ?? brand.productName,
    companyName: brand.companyName ?? brand.productName,
    publisherName: brand.publisherName ?? brand.companyName ?? brand.productName,
    ...extraValues,
  };

  return template.replace(/\$\{([^}]+)\}/g, (_, rawKey) => {
    const key = String(rawKey).trim();
    const value = baseValues[key];
    return value === undefined || value === null ? '' : String(value);
  });
}

type BrandingCopyKey = keyof BrandingCopy;

export function resolveBrandCopy(
  key: BrandingCopyKey,
  fallback: (
    tokens: BrandingTokenValues,
    brand: BrandingRuntimeConfig
  ) => string,
  extraValues: BrandingTokenValues = {}
): string {
  const brand = getBranding();
  const tokens: BrandingTokenValues = {
    productName: brand.productName,
    shortName: brand.shortName ?? brand.productName,
    companyName: brand.companyName ?? brand.productName,
    publisherName: brand.publisherName ?? brand.companyName ?? brand.productName,
    ...extraValues,
  };

  const template = brand.copy?.[key];
  if (template) {
    return interpolateBrandTemplate(template, tokens);
  }

  return fallback(tokens, brand);
}
