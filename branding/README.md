# Branding Configuration

This directory contains the white-label configuration for the application.  Branding is resolved at runtime so resellers can ship alternative product names, colours, copy, and industry-specific presets without patching the codebase.

## How branding is loaded

1. `branding/default.json` defines the base configuration and a few reference profiles.
2. Optionally, overrides are merged in this order:
   - `branding/overrides.json`
   - `branding/profiles/<profile-id>.json` (profile-specific overrides)
   - `${RESOURCES}/../branding/*.json` when running packaged builds (copy a branding folder next to the app bundle).
   - `process.env.APP_BRANDING_FILE` (absolute path)
3. The active profile is selected via:
   - `APP_BRANDING_PROFILE` environment variable
   - `activeProfileId` in the merged config
   - `defaultProfileId`

All overrides are deep-merged, so you can specify only the fields you need to customise.

## Profiles and industries

Each profile represents a reseller-ready skin.  Profiles inherit from the default profile, so you only need to override fields that differ:

```jsonc
{
  "profiles": {
    "frappe-books": { /* base profile */ },
    "non-profit-rotary": {
      "productName": "Rotary Ledger",
      "industry": {
        "vertical": "Non-Profit",
        "segment": "Rotary Clubs",
        "description": "Tailored defaults for Rotary Club treasurers."
      }
    }
  }
}
```

Useful fields per profile:

- `productName`, `shortName`, `companyName`, `publisherName`
- `appId` and `artifactName` (used by electron-builder)
- `dbFolderName` and `softwareName` (used for file storage and exports)
- `colors` and `assets` (hook into theming or packaging as needed)
- `copy` (strings with `${token}` placeholders that are interpolated automatically)
- `industry` metadata for vertical-specific messaging

## Tokens available in `copy`

You can use these placeholders inside any `copy` string:

- `${productName}`
- `${shortName}`
- `${companyName}`
- `${publisherName}`
- any extra token supplied by the caller (e.g. `${filePath}`)

Example:

```json
"copy": {
  "welcomeHeadline": "Welcome ${vertical} teams to ${productName}"
}
```

## Runtime and build usage

- The Electron main process, preload bridge, renderer, CLI scripts, and Playwright UI tests all consume the same runtime config via `branding/runtime.js`.
- `APP_BRANDING_PROFILE` can be provided while running `yarn dev`, during builds, or at runtime for packaged apps.
- When distributing a white-labelled build, drop a `branding` folder (with `default.json` + overrides) next to the app executable so resellers can swap configurations without recompiling.

## Industry-specific tailoring

A profile’s `industry` block is exposed to the renderer (`window.branding.industry`). You can:

1. Adjust welcome copy via `copy.welcomeHeadline`.
2. Toggle vertical-specific UI by checking `branding.industry.vertical`.
3. Preload fixtures or chart-of-accounts templates keyed by `industry.segment`.

The Rotary Club sample profile shows how to target non-profit deployments.

## Updating translations

Brand-aware copy now uses placeholders (e.g. `Welcome to ${0}`). Existing translation files still reference `Frappe Books` and will gracefully fall back to English until they are updated.  To localise the new strings, regenerate the CSVs with `yarn script:translate` or edit them manually, ensuring the placeholders (`${0}`, `${1}`, …) are kept intact.

## Quick start for a reseller

1. Duplicate `branding/default.json` to `branding/profiles/<your-profile>.json`.
2. Override the fields you care about (names, colours, copy, assets).
3. Run with `APP_BRANDING_PROFILE=<your-profile> yarn dev` to verify.
4. Ship a build with `APP_BRANDING_PROFILE=<your-profile> yarn build` or place the customised branding folder beside the packaged app.
5. Update translations or assets as needed.

This structure should let resellers spin up industry-specific flavours (e.g. non-profit Rotary clubs) without touching the core product code.
