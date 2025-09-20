const fs = require('fs');
const path = require('path');

const dirname = __dirname;
const defaultConfigPath = path.join(dirname, 'default.json');

function readJson(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error && error.code !== 'ENOENT') {
      console.warn(`[branding] failed to read ${filePath}:`, error);
    }
    return null;
  }
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function deepMerge(target, source) {
  if (!isPlainObject(target) || !isPlainObject(source)) {
    return target;
  }

  for (const key of Object.keys(source)) {
    const sourceValue = source[key];
    if (Array.isArray(sourceValue)) {
      target[key] = sourceValue.slice();
      continue;
    }

    if (isPlainObject(sourceValue)) {
      const base = isPlainObject(target[key]) ? target[key] : {};
      target[key] = deepMerge({ ...base }, sourceValue);
      continue;
    }

    if (sourceValue !== undefined) {
      target[key] = sourceValue;
    }
  }

  return target;
}

function deepClone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function resolveOverridePaths(profileId) {
  const cwd = process.cwd();
  const general = new Set();
  const profile = new Set();

  if (process.env.APP_BRANDING_FILE) {
    general.add(process.env.APP_BRANDING_FILE);
  }

  general.add(path.join(cwd, 'branding', 'overrides.json'));
  general.add(path.join(dirname, 'overrides.json'));

  if (profileId) {
    profile.add(path.join(cwd, 'branding', 'profiles', `${profileId}.json`));
    profile.add(path.join(dirname, 'profiles', `${profileId}.json`));
  }

  const resourcesPath = process.resourcesPath
    ? path.join(process.resourcesPath, '../branding')
    : null;
  if (resourcesPath) {
    general.add(path.join(resourcesPath, 'overrides.json'));
    if (profileId) {
      profile.add(path.join(resourcesPath, 'profiles', `${profileId}.json`));
    }
  }

  return {
    general: Array.from(general),
    profile: Array.from(profile),
  };
}

function getAvailableProfiles(config) {
  const profiles = config?.profiles ?? {};
  return Object.entries(profiles).map(([id, value]) => ({
    id,
    label: value?.label ?? value?.productName ?? id,
    productName: value?.productName ?? '',
    industry: value?.industry ?? null,
    description: value?.industry?.description ?? value?.copy?.welcomeHeadline ?? '',
  }));
}

function resolveProfile(config, profileId) {
  const defaultProfileId = config?.defaultProfileId ?? 'default';
  const profiles = config?.profiles ?? {};

  const requestedId = profiles[profileId] ? profileId : defaultProfileId;
  const baseProfile = deepClone(profiles[defaultProfileId] ?? {});
  const requestedProfile = requestedId === defaultProfileId
    ? deepClone(profiles[defaultProfileId] ?? {})
    : deepClone(profiles[requestedId] ?? {});

  const merged = deepMerge({ ...baseProfile }, requestedProfile ?? {});

  merged.productName = merged.productName ?? baseProfile.productName ?? 'Frappe Books';
  merged.shortName = merged.shortName ?? merged.productName;
  merged.companyName = merged.companyName ?? merged.productName;
  merged.publisherName = merged.publisherName ?? config?.reseller?.name ?? merged.companyName;
  merged.dbFolderName = merged.dbFolderName ?? merged.productName;
  merged.softwareName = merged.softwareName ?? merged.productName;
  merged.homepage = merged.homepage ?? config?.reseller?.website ?? '';
  merged.supportEmail = merged.supportEmail ?? config?.reseller?.supportEmail ?? '';
  merged.appId = merged.appId ?? baseProfile.appId ?? 'app.generated.id';
  merged.artifactName = merged.artifactName ?? baseProfile.artifactName ?? '${productName}-v${version}-${os}-${arch}.${ext}';

  return {
    profileId: requestedId,
    defaultProfileId,
    configVersion: config?.configVersion ?? 1,
    availableProfiles: getAvailableProfiles(config),
    reseller: config?.reseller ?? null,
    ...merged,
  };
}

function loadBaseConfig() {
  const config = readJson(defaultConfigPath) ?? {};
  return config;
}

function loadBrandingConfig(options = {}) {
  const baseConfig = loadBaseConfig();
  const { general } = resolveOverridePaths();
  const generalSet = new Set(general);
  let mergedConfig = general.reduce((acc, filePath) => {
    const data = readJson(filePath);
    if (!data) {
      return acc;
    }
    return deepMerge(acc, data);
  }, deepClone(baseConfig) ?? {});

  const requestedProfileId =
    options.profileId ??
    process.env.APP_BRANDING_PROFILE ??
    mergedConfig.activeProfileId ??
    mergedConfig.defaultProfileId;

  const profileOverrides = resolveOverridePaths(requestedProfileId).profile;
  mergedConfig = profileOverrides.reduce((acc, filePath) => {
    if (generalSet.has(filePath)) {
      return acc;
    }
    const data = readJson(filePath);
    if (!data) {
      return acc;
    }
    return deepMerge(acc, data);
  }, mergedConfig);

  return resolveProfile(mergedConfig, requestedProfileId);
}

let cachedBranding = null;

function getBranding(options = {}) {
  if (cachedBranding && !options.forceReload && !options.profileId) {
    return cachedBranding;
  }

  const branding = loadBrandingConfig(options);
  if (!options.forceReload && !options.profileId) {
    cachedBranding = branding;
  }
  return branding;
}

function getBrandingSummary() {
  const baseConfig = loadBaseConfig();
  return {
    configVersion: baseConfig?.configVersion ?? 1,
    defaultProfileId: baseConfig?.defaultProfileId ?? 'default',
    profiles: getAvailableProfiles(baseConfig),
  };
}

module.exports = getBranding;
module.exports.default = getBranding;
module.exports.getBranding = getBranding;
module.exports.loadBrandingConfig = loadBrandingConfig;
module.exports.getBrandingSummary = getBrandingSummary;
