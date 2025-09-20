export interface BrandingIndustry {
  vertical?: string;
  segment?: string;
  description?: string;
}

export interface BrandingColors {
  primary?: string;
  accent?: string;
  neutral?: string;
  background?: string;
  surface?: string;
}

export interface BrandingAssets {
  logoLight?: string;
  logoDark?: string;
  icon?: string;
  wordmark?: string;
  splash?: string;
}

export interface BrandingCopy {
  welcomeHeadline?: string;
  demoCtaDescription?: string;
  fileAccessDenied?: string;
  closeAndTryManual?: string;
  reloadPrompt?: string;
  updateRestartMessage?: string;
  [key: string]: string | undefined;
}

export interface BrandingProfile {
  label?: string;
  productName: string;
  shortName?: string;
  companyName?: string;
  publisherName?: string;
  appId?: string;
  artifactName?: string;
  homepage?: string;
  supportEmail?: string;
  dbFolderName?: string;
  softwareName?: string;
  colors?: BrandingColors;
  assets?: BrandingAssets;
  copy?: BrandingCopy;
  industry?: BrandingIndustry;
  reseller?: BrandingReseller;
  [key: string]: unknown;
}

export interface BrandingReseller {
  name?: string;
  website?: string;
  supportEmail?: string;
  [key: string]: unknown;
}

export interface BrandingProfileSummary {
  id: string;
  label: string;
  productName?: string;
  industry?: BrandingIndustry | null;
  description?: string;
}

export interface BrandingRuntimeConfig extends BrandingProfile {
  profileId: string;
  defaultProfileId: string;
  configVersion: number;
  availableProfiles: BrandingProfileSummary[];
  reseller: BrandingReseller | null;
}

export interface LoadBrandingOptions {
  profileId?: string;
  forceReload?: boolean;
}

export function loadBrandingConfig(
  options?: LoadBrandingOptions
): BrandingRuntimeConfig;

export function getBranding(
  options?: LoadBrandingOptions & { forceReload?: boolean }
): BrandingRuntimeConfig;

export interface BrandingSummary {
  configVersion: number;
  defaultProfileId: string;
  profiles: BrandingProfileSummary[];
}

export function getBrandingSummary(): BrandingSummary;

declare const defaultFn: typeof getBranding;
export default defaultFn;
