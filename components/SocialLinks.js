import { FaGithub, FaInstagram, FaLinkedin, FaMedium } from "react-icons/fa";

const iconByName = {
  github: FaGithub,
  linkedin: FaLinkedin,
  medium: FaMedium,
  instagram: FaInstagram,
};

export default function SocialLinks({
  socials,
  itemClassName = "",
  iconClassName = "h-5 w-5",
  withLabels = false,
}) {
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {socials.map((social) => {
        const Icon = iconByName[social.icon];
        if (!Icon) return null;

        return (
          <li key={social.href}>
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className={
                itemClassName ||
                "inline-flex items-center gap-2 rounded-full border border-zinc-800 p-3 text-zinc-400 transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-300"
              }
            >
              <Icon className={iconClassName} />
              {withLabels ? <span className="text-sm">{social.label}</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
