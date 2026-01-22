# Publishing Snoopr SDK to Production

This guide explains how to switch the SDK from development to production URLs before publishing.

## Quick Start

When you're ready to publish the SDK for production use:

1. **Update the configuration file:**
   ```bash
   # Edit src/config/default-config.ts
   ```

2. **Change these values:**
   ```typescript
   export const ENVIRONMENT = 'production';  // Change from 'development'
   export const API_BASE_URL = 'https://api.snoopr.co';
   export const CDN_URL = 'https://cdn.snoopr.co';
   ```

3. **Rebuild the SDK:**
   ```bash
   npm run build
   ```

4. **Publish to npm:**
   ```bash
   npm version patch  # or minor/major
   npm publish
   ```

---

## Configuration File Location

**File:** `src/config/default-config.ts`

This is the ONLY file you need to modify to switch environments.

---

## Getting Production URLs

After deploying your backend to production:

### 1. Get Production API Gateway URL

```bash
cd backend
sam deploy --config-env prod --no-confirm-changeset

# After deployment completes, get the API URL:
aws cloudformation describe-stacks \
  --stack-name snoopr-backend-prod \
  --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
  --output text
```

**Example output:** `https://api.snoopr.co`

### 2. Get Production CloudFront Domain

```bash
aws cloudformation describe-stacks \
  --stack-name snoopr-backend-prod \
  --query 'Stacks[0].Outputs[?OutputKey==`CompiledStoriesCDNUrl`].OutputValue' \
  --output text
```

**Example output:** `https://cdn.snoopr.co`

---

## Configuration Examples

### Development Configuration (Current)

```typescript
// src/config/default-config.ts
export const ENVIRONMENT = 'development';
export const API_BASE_URL = 'https://api-dev.snoopr.co';
export const CDN_URL = 'https://cdn-dev.snoopr.co';
```

### Production Configuration (After Deployment)

```typescript
// src/config/default-config.ts
export const ENVIRONMENT = 'production';
export const API_BASE_URL = 'https://api.snoopr.co';
export const CDN_URL = 'https://cdn.snoopr.co';
```

---

## Version Management

### Development Versions (Pre-release)

For internal testing with dev URLs:

```bash
npm version prerelease --preid dev
# Example: 1.0.0 -> 1.0.1-dev.0
npm publish --tag dev
```

Apps can install: `npm install react-native-snoopr@dev`

### Production Versions

For production releases with prod URLs:

```bash
# Update config to production URLs first!
npm version patch  # 1.0.0 -> 1.0.1
npm publish
```

Apps install: `npm install react-native-snoopr@latest`

---

## Checklist Before Publishing

- [ ] Backend deployed to production (`sam deploy --config-env prod`)
- [ ] Production API Gateway URL obtained
- [ ] Production CloudFront domain obtained
- [ ] `src/config/default-config.ts` updated with production URLs
- [ ] `ENVIRONMENT` changed to `'production'`
- [ ] SDK rebuilt (`npm run build`)
- [ ] Version bumped (`npm version patch/minor/major`)
- [ ] Published to npm (`npm publish`)
- [ ] Git tag pushed (`git push --tags`)

---

## Testing Before Publishing

### 1. Test Locally with Production URLs

Before publishing, test the SDK with production URLs locally:

```bash
# In SDK directory
npm run build

# In example app directory
npm run snoopr-update  # Rebuild SDK in example app
npm run dev

# Test that stories load from production backend
```

### 2. Verify URLs

Add this to your test app to verify configuration:

```typescript
import { apiService } from 'react-native-snoopr';

console.log('API URL:', apiService.getBaseUrl());
console.log('CDN URL:', apiService.getCdnUrl());
```

Expected output:
```
API URL: https://api.snoopr.co
CDN URL: https://cdn.snoopr.co
```

---

## Rollback Plan

If you accidentally publish with wrong URLs:

### Option 1: Deprecate and Republish

```bash
# Deprecate the bad version
npm deprecate react-native-snoopr@1.0.1 "Wrong URLs - use 1.0.2"

# Fix config, rebuild, publish new version
# Update default-config.ts
npm run build
npm version patch
npm publish
```

### Option 2: Unpublish (within 72 hours)

```bash
npm unpublish react-native-snoopr@1.0.1
```

**Warning:** Only works within 72 hours of publishing.

---

## Maintaining Two Versions

You can maintain separate dev and prod versions:

### Strategy 1: Branches

```bash
# Development branch (uses dev URLs)
git checkout develop
# default-config.ts has dev URLs
npm version prerelease --preid dev
npm publish --tag dev

# Production branch (uses prod URLs)
git checkout main
# default-config.ts has prod URLs
npm version patch
npm publish
```

### Strategy 2: Separate Packages

- `react-native-snoopr-dev` (dev URLs)
- `react-native-snoopr` (prod URLs)

---

## Environment Detection (Future Enhancement)

Currently, URLs are baked into the SDK at build time. If you want runtime environment detection in the future:

```typescript
// Future enhancement idea
export function getConfig() {
  // Could read from app's environment
  const env = process.env.SNOOPR_ENV || ENVIRONMENT;

  if (env === 'production') {
    return PROD_CONFIG;
  }
  return DEV_CONFIG;
}
```

**Note:** React Native doesn't have built-in environment variables, so this requires additional setup.

---

## FAQ

### Q: Why can't SDK users configure URLs?

**A:** Security and simplicity. SDK users should only need to provide their `apiKey` and `appId`. The infrastructure URLs are controlled by the SDK package to ensure they point to the correct backend for each version.

### Q: What if I have staging environment?

**A:** Add a staging configuration to `default-config.ts`:

```typescript
export const STAGING_CONFIG = {
  apiBaseUrl: 'https://api-staging.snoopr.co',
  cdnUrl: 'https://cdn-staging.snoopr.co',
};
```

Then publish separate versions for each environment.

### Q: How do I test production config locally?

**A:**
1. Update `default-config.ts` to production URLs
2. Run `npm run build` in SDK
3. Run `npm run snoopr-update` in example app
4. Test the example app - it will use production backend

Don't forget to switch back to dev URLs before committing!

---

## Contact

For questions about publishing, contact the backend team to get production URLs.
