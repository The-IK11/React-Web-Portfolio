import { isValidHttpsUrl } from "@/lib/urlValidation";
import { profile } from "@/data/profile";
import { site } from "@/data/site";

/**
 * The single editable settings document. Keeping the profile, hero, about,
 * footer and animation preferences together means the public site only needs
 * one realtime read, and every value has a static fallback in `data/`.
 */
export const SITE_SETTINGS_COLLECTION = "siteSettings";
export const SITE_SETTINGS_DOC_ID = "general";

export const DEFAULT_SITE_SETTINGS = {
  profile: {
    name: profile.name,
    role: profile.role,
    // Empty means "use the bundled profile image". Only HTTPS URLs are saved.
    photoUrl: "",
  },
  hero: {
    heading: profile.greetingPrefix,
    subtitle: profile.tagline,
    introDesktop: profile.subtitles.desktop,
    introMobile: profile.subtitles.mobile,
    availability: site.availability,
    resumeLabel: site.cta.resume,
    hireLabel: site.cta.hire,
  },
  about: {
    heading: site.headings.about.title,
    description: profile.about.paragraphs[0],
    additionalText: profile.about.paragraphs.slice(1).join("\n\n"),
  },
  footer: {
    heading: "Designed & Built by",
    description: "",
    tagline: site.footer.tagline,
    copyrightText: site.footer.rights,
  },
  animations: {
    profileEnabled: true,
    profileStyle: "float",
    cursorEnabled: true,
    cursorStyle: "glow",
    astronautEnabled: true,
  },
};

const PROFILE_STYLES = new Set(["float", "pulse", "still"]);
const CURSOR_STYLES = new Set(["glow", "dot"]);

function text(value, fallback, { allowEmpty = false } = {}) {
  if (typeof value !== "string") return fallback;

  if (!allowEmpty && value.trim() === "") return fallback;

  return value;
}

function boolean(value, fallback) {
  return typeof value === "boolean" ? value : fallback;
}

function choice(value, allowed, fallback) {
  return typeof value === "string" && allowed.has(value) ? value : fallback;
}

function imageUrl(value, fallback) {
  return isValidHttpsUrl(value) ? String(value).trim() : fallback;
}

/** Merge a Firestore record with static defaults and validate every value. */
export function normalizeSiteSettings(record) {
  const source = record ?? {};
  const profileSource = source.profile ?? {};
  const heroSource = source.hero ?? {};
  const aboutSource = source.about ?? {};
  const footerSource = source.footer ?? {};
  const animationSource = source.animations ?? {};

  return {
    profile: {
      name: text(profileSource.name, DEFAULT_SITE_SETTINGS.profile.name),
      role: text(profileSource.role, DEFAULT_SITE_SETTINGS.profile.role),
      photoUrl: imageUrl(profileSource.photoUrl, profile.photo),
    },
    hero: {
      heading: text(
        heroSource.heading,
        DEFAULT_SITE_SETTINGS.hero.heading
      ),
      subtitle: text(
        heroSource.subtitle,
        DEFAULT_SITE_SETTINGS.hero.subtitle
      ),
      introDesktop: text(
        heroSource.introDesktop,
        DEFAULT_SITE_SETTINGS.hero.introDesktop
      ),
      introMobile: text(
        heroSource.introMobile,
        DEFAULT_SITE_SETTINGS.hero.introMobile
      ),
      availability: text(
        heroSource.availability,
        DEFAULT_SITE_SETTINGS.hero.availability
      ),
      resumeLabel: text(
        heroSource.resumeLabel,
        DEFAULT_SITE_SETTINGS.hero.resumeLabel
      ),
      hireLabel: text(
        heroSource.hireLabel,
        DEFAULT_SITE_SETTINGS.hero.hireLabel
      ),
    },
    about: {
      heading: text(
        aboutSource.heading,
        DEFAULT_SITE_SETTINGS.about.heading
      ),
      description: text(
        aboutSource.description,
        DEFAULT_SITE_SETTINGS.about.description
      ),
      additionalText: text(
        aboutSource.additionalText,
        DEFAULT_SITE_SETTINGS.about.additionalText,
        { allowEmpty: true }
      ),
    },
    footer: {
      heading: text(
        footerSource.heading,
        DEFAULT_SITE_SETTINGS.footer.heading
      ),
      description: text(footerSource.description, "", { allowEmpty: true }),
      tagline: text(footerSource.tagline, "", { allowEmpty: true }),
      copyrightText: text(
        footerSource.copyrightText,
        DEFAULT_SITE_SETTINGS.footer.copyrightText
      ),
    },
    animations: {
      profileEnabled: boolean(
        animationSource.profileEnabled,
        DEFAULT_SITE_SETTINGS.animations.profileEnabled
      ),
      profileStyle: choice(
        animationSource.profileStyle,
        PROFILE_STYLES,
        DEFAULT_SITE_SETTINGS.animations.profileStyle
      ),
      cursorEnabled: boolean(
        animationSource.cursorEnabled,
        DEFAULT_SITE_SETTINGS.animations.cursorEnabled
      ),
      cursorStyle: choice(
        animationSource.cursorStyle,
        CURSOR_STYLES,
        DEFAULT_SITE_SETTINGS.animations.cursorStyle
      ),
      astronautEnabled: boolean(
        animationSource.astronautEnabled,
        DEFAULT_SITE_SETTINGS.animations.astronautEnabled
      ),
    },
  };
}

/** Split the optional "additional text" field into paragraphs. */
export function splitAdditionalParagraphs(value) {
  return String(value ?? "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
