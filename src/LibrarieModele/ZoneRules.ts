// Regulile de business pentru o zona DNS, comune pentru aplicatia MVC (WebApp) si pentru API (WebApi).

// Valorile permise pentru dns_zones.status
export const ZONE_STATUS_VALUES = ['active', 'pending', 'suspended'] as const;
export type ZoneStatus = (typeof ZONE_STATUS_VALUES)[number];

// Nume de domeniu valid, cu litere mici (ex. exemplu.ro, sub.exemplu.com)
export const DOMAIN_REGEX = /^(?=.{1,253}$)(?!-)([a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/;

// Limitele pentru TTL (secunde)
export const TTL_MIN = 60;
export const TTL_MAX = 86400;
export const TTL_DEFAULT = 3600;
