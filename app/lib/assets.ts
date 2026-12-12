// Prefix for files in /public. Empty locally, "/lerato" in production.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const assetUrl = (path: string) => `${BASE}${path.startsWith("/") ? path : `/${path}`}`;

export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.mycompany.leratobooks&pcampaignid=web_share";
export const FACEBOOK_URL = "https://www.facebook.com/WhereLoveComesAlive";
export const AUTHOR_PORTAL_URL = "https://www.klevabasket.com/lerato/admin/author-portal.html";
export const ADMIN_PORTAL_URL = "https://www.klevabasket.com/lerato/admin/admin-review.html";
export const PRIVACY_URL = "https://www.klevabasket.com/lerato/admin/leratostoriesprivacy.html";
export const DELETE_URL = "https://www.klevabasket.com/lerato/admin/delete-account.html";
