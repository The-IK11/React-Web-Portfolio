import { DEFAULT_SITE_SETTINGS } from "@/lib/siteSettingsDefaults";
import { profile } from "@/data/profile";

/** Resolve a dot-separated path such as `hero.heading`. */
export function getByPath(source, path) {
  return String(path)
    .split(".")
    .reduce(
      (value, key) => (value == null ? undefined : value[key]),
      source
    );
}

function defaultFor(path) {
  return getByPath(DEFAULT_SITE_SETTINGS, path);
}

/**
 * Editable site settings, grouped for the admin UI.
 *
 * Keys are dot paths because Firestore stores the values as nested maps.
 * Field limits mirror the proposed `siteSettings/general` security rule.
 */
export const SITE_SETTINGS_GROUPS = [
  {
    id: "profile",
    view: "content",
    label: "Profile",
    description:
      "Identity and profile picture used across the hero, about and footer.",
    fields: [
      {
        key: "profile.name",
        label: "Full name",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Your full name",
        defaultValue: defaultFor("profile.name"),
      },
      {
        key: "profile.role",
        label: "Professional title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Flutter Developer",
        defaultValue: defaultFor("profile.role"),
      },
      {
        key: "profile.photoUrl",
        label: "Profile picture URL",
        type: "image",
        required: false,
        maxLength: 500,
        defaultValue: defaultFor("profile.photoUrl"),
        fallbackSrc: profile.photo,
        fallbackLabel: "Bundled profile picture",
        help: "Paste an HTTPS Cloudinary URL. Leave blank to use the bundled profile picture.",
      },
    ],
  },
  {
    id: "hero",
    view: "content",
    label: "Hero section",
    description:
      "The first screen of the site. The full name from the Profile group is appended to the heading.",
    fields: [
      {
        key: "hero.heading",
        label: "Hero heading",
        type: "text",
        required: true,
        maxLength: 160,
        placeholder: "Hey, I'm",
        defaultValue: defaultFor("hero.heading"),
        help: "Displayed immediately before your full name.",
      },
      {
        key: "hero.subtitle",
        label: "Hero subtitle",
        type: "textarea",
        required: true,
        maxLength: 300,
        rows: 3,
        defaultValue: defaultFor("hero.subtitle"),
      },
      {
        key: "hero.introDesktop",
        label: "Short introduction (desktop)",
        type: "textarea",
        required: true,
        maxLength: 300,
        rows: 2,
        defaultValue: defaultFor("hero.introDesktop"),
      },
      {
        key: "hero.introMobile",
        label: "Short introduction (mobile)",
        type: "textarea",
        required: true,
        maxLength: 300,
        rows: 2,
        defaultValue: defaultFor("hero.introMobile"),
      },
      {
        key: "hero.availability",
        label: "Availability badge",
        type: "text",
        required: true,
        maxLength: 80,
        placeholder: "Available for work",
        defaultValue: defaultFor("hero.availability"),
      },
      {
        key: "hero.resumeLabel",
        label: "Resume button label",
        type: "text",
        required: true,
        maxLength: 60,
        defaultValue: defaultFor("hero.resumeLabel"),
      },
      {
        key: "hero.hireLabel",
        label: "Hire button label",
        type: "text",
        required: true,
        maxLength: 60,
        defaultValue: defaultFor("hero.hireLabel"),
      },
    ],
  },
  {
    id: "about",
    view: "content",
    label: "About section",
    description:
      "The About Me copy. The three statistics below it remain part of the fixed layout.",
    fields: [
      {
        key: "about.heading",
        label: "About section heading",
        type: "text",
        required: true,
        maxLength: 160,
        defaultValue: defaultFor("about.heading"),
      },
      {
        key: "about.description",
        label: "About Me description",
        type: "textarea",
        required: true,
        maxLength: 5000,
        rows: 5,
        defaultValue: defaultFor("about.description"),
      },
      {
        key: "about.additionalText",
        label: "Additional About Me text",
        type: "textarea",
        required: false,
        maxLength: 5000,
        rows: 5,
        defaultValue: defaultFor("about.additionalText"),
        help: "Optional. Separate multiple text blocks with a blank line.",
      },
    ],
  },
  {
    id: "footer",
    view: "content",
    label: "Footer",
    description:
      "Footer copy shown at the bottom of every public page. The year is added automatically.",
    fields: [
      {
        key: "footer.heading",
        label: "Footer heading",
        type: "text",
        required: true,
        maxLength: 120,
        defaultValue: defaultFor("footer.heading"),
        help: "Your full name is appended to this line.",
      },
      {
        key: "footer.description",
        label: "Footer description",
        type: "textarea",
        required: false,
        maxLength: 500,
        rows: 3,
        defaultValue: defaultFor("footer.description"),
        help: "Optional. Leave blank to hide this line.",
      },
      {
        key: "footer.tagline",
        label: "Footer tagline",
        type: "text",
        required: false,
        maxLength: 200,
        defaultValue: defaultFor("footer.tagline"),
        help: "Optional. Leave blank to hide this line.",
      },
      {
        key: "footer.copyrightText",
        label: "Copyright text",
        type: "text",
        required: true,
        maxLength: 200,
        defaultValue: defaultFor("footer.copyrightText"),
        help: "Shown after the year and your name.",
      },
    ],
  },
  {
    id: "animations",
    view: "animations",
    label: "Animation settings",
    description:
      "Control the public-site effects. Touch devices and visitors who prefer reduced motion always skip pointer and scroll effects.",
    fields: [
      {
        key: "animations.profileEnabled",
        label: "Profile image animation",
        type: "toggle",
        defaultValue: defaultFor("animations.profileEnabled"),
        help: "Entrance, glow and subtle hover movement on the About profile picture.",
      },
      {
        key: "animations.profileStyle",
        label: "Profile animation style",
        type: "select",
        defaultValue: defaultFor("animations.profileStyle"),
        options: [
          { value: "float", label: "Gentle float" },
          { value: "pulse", label: "Glowing pulse" },
          { value: "still", label: "Entrance only" },
        ],
        help: "Used when the profile animation is enabled.",
      },
      {
        key: "animations.cursorEnabled",
        label: "Custom cursor",
        type: "toggle",
        defaultValue: defaultFor("animations.cursorEnabled"),
        help: "A subtle desktop-only follower. The native cursor always remains visible.",
      },
      {
        key: "animations.cursorStyle",
        label: "Cursor style",
        type: "select",
        defaultValue: defaultFor("animations.cursorStyle"),
        options: [
          { value: "glow", label: "Glow ring" },
          { value: "dot", label: "Soft dot" },
        ],
        help: "Used when the custom cursor is enabled.",
      },
      {
        key: "animations.astronautEnabled",
        label: "Floating astronaut",
        type: "toggle",
        defaultValue: defaultFor("animations.astronautEnabled"),
        help: "Shows the existing space-boy Lottie asset while scrolling on larger screens.",
      },
    ],
  },
];

export const SITE_SETTINGS_FIELDS = SITE_SETTINGS_GROUPS.flatMap(
  (group) => group.fields
);

export function getSettingsGroups(view) {
  return SITE_SETTINGS_GROUPS.filter((group) => group.view === view);
}
