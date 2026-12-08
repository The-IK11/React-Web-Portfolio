import { COLLECTIONS } from "@/lib/firestore";
import { skillIconMap } from "@/data/skillIcons";

const displayOrderField = {
  name: "displayOrder",
  label: "Display order",
  type: "number",
  required: true,
  min: 0,
  max: 999,
  step: 1,
  help: "Lower numbers appear first on the public site (0–999).",
};

/**
 * CMS field definitions.
 *
 * These map 1:1 to the deployed Firestore data contract and security rules.
 * Do not add fields here without updating the rules first — writes containing
 * unknown fields are rejected by `hasOnlyFields`.
 */
export const CONTENT_SCHEMAS = {
  [COLLECTIONS.projects]: {
    label: "Projects",
    singular: "project",
    description: "Apps and case studies shown in the projects grid.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Project name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        maxLength: 2000,
        rows: 5,
        placeholder: "What the project does and what you built.",
      },
      {
        name: "technologies",
        label: "Technologies",
        type: "tags",
        required: true,
        maxItems: 10,
        maxItemLength: 40,
        placeholder: "Flutter, Firebase, REST APIs",
        help: "Comma-separated, up to 10 items (40 characters each).",
      },
      {
        name: "imageUrl",
        label: "Image URL",
        type: "image",
        required: true,
        maxLength: 500,
        help: "Paste an HTTPS Cloudinary (or other HTTPS) image URL.",
      },
      {
        name: "playStoreUrl",
        label: "Google Play URL",
        type: "url",
        required: false,
        maxLength: 500,
        placeholder: "https://play.google.com/store/apps/details?id=…",
      },
      {
        name: "appStoreUrl",
        label: "App Store URL",
        type: "url",
        required: false,
        maxLength: 500,
        placeholder: "https://apps.apple.com/…",
      },
      {
        name: "demoUrl",
        label: "Demo URL",
        type: "url",
        required: false,
        maxLength: 500,
        placeholder: "https://…",
      },
      {
        name: "statusNote",
        label: "Status note",
        type: "textarea",
        required: false,
        maxLength: 300,
        rows: 2,
        placeholder: "Optional note shown on the project card.",
      },
      displayOrderField,
    ],
  },

  [COLLECTIONS.experiences]: {
    label: "Experience",
    singular: "experience",
    description: "Roles and work history shown in the timeline.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Role title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Junior Flutter Developer",
      },
      {
        name: "company",
        label: "Company",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Company name",
      },
      {
        name: "duration",
        label: "Duration",
        type: "text",
        required: true,
        maxLength: 80,
        placeholder: "Dec 2024 - Present",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        maxLength: 2000,
        rows: 4,
        placeholder: "What you worked on and delivered.",
      },
      displayOrderField,
    ],
  },

  [COLLECTIONS.skills]: {
    label: "Skills",
    singular: "skill",
    description: "Skill cards with an icon and brand colour.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Flutter",
      },
      {
        name: "icon",
        label: "Icon",
        type: "icon",
        required: true,
        maxLength: 60,
        datalist: Object.keys(skillIconMap),
        placeholder: "Icons.flutter_dash",
        help: "Use an existing Flutter icon key such as Icons.flutter_dash.",
      },
      {
        name: "color",
        label: "Colour",
        type: "color",
        required: true,
        placeholder: "#8B5CF6",
        help: "Six-digit hex colour, e.g. #8B5CF6.",
      },
      displayOrderField,
    ],
  },

  [COLLECTIONS.services]: {
    label: "Services",
    singular: "service",
    description: "Service cards shown on the home page.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Mobile app development",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        maxLength: 2000,
        rows: 4,
        placeholder: "Describe the service.",
      },
      {
        name: "imageUrl",
        label: "Image URL",
        type: "image",
        required: true,
        maxLength: 500,
        help: "Paste an HTTPS Cloudinary (or other HTTPS) image URL.",
      },
      displayOrderField,
    ],
  },

  [COLLECTIONS.publications]: {
    label: "Publications",
    singular: "publication",
    description: "Open-source projects and packages.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Publication name",
      },
      {
        name: "description",
        label: "Description",
        type: "textarea",
        required: true,
        maxLength: 2000,
        rows: 4,
        placeholder: "What the publication is and why it is useful.",
      },
      {
        name: "type",
        label: "Type",
        type: "select",
        required: true,
        options: ["Package", "Open Source"],
      },
      {
        name: "date",
        label: "Date",
        type: "text",
        required: true,
        maxLength: 40,
        placeholder: "Nov 2025",
        help: "Free-form label displayed on the card.",
      },
      {
        name: "linkUrl",
        label: "Link URL",
        type: "url",
        required: true,
        maxLength: 500,
        placeholder: "https://github.com/…",
      },
      {
        name: "imageUrl",
        label: "Image URL",
        type: "image",
        required: true,
        maxLength: 500,
        help: "Paste an HTTPS Cloudinary (or other HTTPS) image URL.",
      },
      displayOrderField,
    ],
  },

  [COLLECTIONS.education]: {
    label: "Education",
    singular: "education entry",
    description: "Degrees and academic history.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Qualification",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "BSc in Computer Science",
      },
      {
        name: "institution",
        label: "Institution",
        type: "text",
        required: true,
        maxLength: 160,
        placeholder: "University name",
      },
      {
        name: "location",
        label: "Location",
        type: "text",
        required: true,
        maxLength: 80,
        placeholder: "Dhaka",
      },
      {
        name: "period",
        label: "Period",
        type: "text",
        required: true,
        maxLength: 80,
        placeholder: "Expected Graduation: 2028",
      },
      {
        name: "result",
        label: "Result",
        type: "text",
        required: false,
        maxLength: 80,
        placeholder: "CGPA 3.75",
        help: "Optional result or grade label.",
      },
      displayOrderField,
    ],
  },

  [COLLECTIONS.certifications]: {
    label: "Certifications",
    singular: "certification",
    description: "Certificates and professional credentials.",
    slugSource: "title",
    fields: [
      {
        name: "title",
        label: "Title",
        type: "text",
        required: true,
        maxLength: 120,
        placeholder: "Flutter App Development Internship",
      },
      {
        name: "issuer",
        label: "Issuer",
        type: "text",
        required: true,
        maxLength: 160,
        placeholder: "Issuing organisation",
      },
      {
        name: "date",
        label: "Date",
        type: "text",
        required: true,
        maxLength: 40,
        placeholder: "Dec 2024",
      },
      displayOrderField,
    ],
  },
};

/** Collections managed by the content CMS (contactMessages is separate). */
export const CMS_COLLECTIONS = Object.keys(CONTENT_SCHEMAS);

export function getContentSchema(collectionName) {
  return CONTENT_SCHEMAS[collectionName] ?? null;
}

export function getImageField(collectionName) {
  return (
    getContentSchema(collectionName)?.fields.find(
      (field) => field.type === "image"
    ) ?? null
  );
}
