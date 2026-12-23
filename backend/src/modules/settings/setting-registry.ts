import { isEmail } from 'class-validator';

import { ApiException } from '../../common/exceptions/api.exception';

export type SettingKey =
  | 'company_name'
  | 'website_title'
  | 'default_seo_title'
  | 'contact_email'
  | 'contact_phone'
  | 'social_links'
  | 'company_logo_media_id';

interface BaseSetting {
  public: true;
  superAdminOnly: boolean;
}

type SettingDefinition =
  | (BaseSetting & { type: 'text'; maxLength: number })
  | (BaseSetting & { type: 'email' })
  | (BaseSetting & { type: 'phone' })
  | (BaseSetting & { type: 'socialLinks' })
  | (BaseSetting & { type: 'mediaId' });

export const SETTING_REGISTRY: Record<SettingKey, SettingDefinition> = {
  company_name: { type: 'text', maxLength: 150, public: true, superAdminOnly: false },
  website_title: { type: 'text', maxLength: 150, public: true, superAdminOnly: true },
  default_seo_title: { type: 'text', maxLength: 150, public: true, superAdminOnly: true },
  contact_email: { type: 'email', public: true, superAdminOnly: false },
  contact_phone: { type: 'phone', public: true, superAdminOnly: false },
  social_links: { type: 'socialLinks', public: true, superAdminOnly: false },
  company_logo_media_id: { type: 'mediaId', public: true, superAdminOnly: true },
};

const SOCIAL_PLATFORMS = new Set([
  'facebook',
  'instagram',
  'linkedin',
  'x',
  'youtube',
]);

export function resolveSettingKey(key: string): SettingKey {
  if (Object.prototype.hasOwnProperty.call(SETTING_REGISTRY, key)) {
    return key as SettingKey;
  }
  throw new ApiException(400, 'VALIDATION_ERROR', 'Setting key is not supported');
}

export function validateSettingValue(key: SettingKey, value: unknown): unknown {
  const definition = SETTING_REGISTRY[key];
  if (value === null && definition.type === 'mediaId') return null;

  switch (definition.type) {
    case 'text':
      if (typeof value !== 'string' || value.trim().length === 0 || value.length > definition.maxLength) {
        throw new ApiException(400, 'VALIDATION_ERROR', `${key} must be non-empty text within its length limit`);
      }
      return value.trim();
    case 'email':
      if (typeof value !== 'string' || value.length > 254 || !isEmail(value)) {
        throw new ApiException(400, 'VALIDATION_ERROR', 'contact_email must be a valid email address');
      }
      return value.trim().toLowerCase();
    case 'phone':
      {
        const normalized = typeof value === 'string' ? value.trim().replace(/[\s()-]/g, '') : '';
      if (
        normalized.length > 16 ||
        !/^\+?[0-9]{7,15}$/.test(normalized)
      ) {
        throw new ApiException(400, 'VALIDATION_ERROR', 'contact_phone must be a valid phone number');
      }
        return normalized;
      }
    case 'socialLinks':
      return validateSocialLinks(value);
    case 'mediaId':
      if (
        typeof value !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
      ) {
        throw new ApiException(400, 'VALIDATION_ERROR', 'company_logo_media_id must be a valid media UUID or null');
      }
      return value.toLowerCase();
  }
}

function validateSocialLinks(value: unknown): Record<string, string> {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    Object.keys(value).length > SOCIAL_PLATFORMS.size
  ) {
    throw new ApiException(400, 'VALIDATION_ERROR', 'social_links must be a supported platform-to-URL object');
  }
  const links: Record<string, string> = {};
  for (const [platform, link] of Object.entries(value)) {
    if (!SOCIAL_PLATFORMS.has(platform) || typeof link !== 'string' || link.length > 2048) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'social_links contains an unsupported platform or URL');
    }
    let url: URL;
    try {
      url = new URL(link);
    } catch {
      throw new ApiException(400, 'VALIDATION_ERROR', 'social_links URLs must use HTTP or HTTPS');
    }
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'social_links URLs must use HTTP or HTTPS');
    }
    links[platform] = url.toString();
  }
  return links;
}
