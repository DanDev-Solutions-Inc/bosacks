import Image from "next/image";
import Link from "next/link";

const LogoLink = ({ onClick }: { onClick?: () => void }) => (
  <Link href="/" onClick={onClick} className="shrink-0">
    <Image
      src="/assets/logo.png"
      alt="BoSacks home"
      width={1136}
      height={422}
      sizes="194px"
      priority
      className="h-14 w-auto md:h-[72px]"
    />
  </Link>
);

export default LogoLink;
