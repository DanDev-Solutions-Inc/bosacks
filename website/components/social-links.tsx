import { Global } from "@interfaces/sanity/Global";
import { LinkedIn, Twitter } from "./icons";

const linkClass = "flex h-10 w-10 items-center justify-center";

const SocialLinks = ({ global }: { global?: Global }) => (
  <div className="flex items-center">
    {global?.twitter && (
      <a
        href={global.twitter}
        target="_blank"
        rel="noreferrer"
        aria-label="BoSacks on Twitter"
        className={linkClass}
      >
        <Twitter size="lg" />
      </a>
    )}
    {global?.linkedIn && (
      <a
        href={global.linkedIn}
        target="_blank"
        rel="noreferrer"
        aria-label="BoSacks on LinkedIn"
        className={linkClass}
      >
        <LinkedIn size="lg" />
      </a>
    )}
  </div>
);

export default SocialLinks;
