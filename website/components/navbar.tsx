import Link from "next/link";
import { useRouter } from "next/router";
import { useCallback, useContext } from "react";

import { HamburgerMenuContext } from "../context/hamburger-menu-context";
import Button from "./button";
import HamburgerMenu from "./hamburger-menu";
import { HamburgerMenuIcon } from "./icons";
import LogoLink from "./logo-link";
import SocialLinks from "./social-links";
import { navLinks } from "@utils/constants";
import useGlobal from "../hooks/useGlobal";

const Navbar = () => {
  const { isOpen, setIsOpen, toggle } = useContext(HamburgerMenuContext);
  const global = useGlobal();
  const { pathname } = useRouter();

  const onClose = useCallback(() => setIsOpen?.(false), [setIsOpen]);

  return (
    <>
      <header className="border-b border-neutral-200" data-track-area="header">
        <div className="container flex h-20 items-center justify-between md:h-24">
          <LogoLink />
          <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
            <ul className="flex items-center gap-6 text-sm">
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    className="nav-link flex h-10 items-center transition-colors hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            {/* Fixed width so the nav doesn't shift once the links load. */}
            <div className="w-20">
              <SocialLinks global={global} />
            </div>
            <Button
              text="Subscribe"
              href={global?.subscribeLink}
              disabled={!global}
            />
          </nav>
          <button
            type="button"
            className="-mr-2 flex h-10 w-10 items-center justify-center md:hidden"
            aria-label="Open menu"
            aria-expanded={!!isOpen}
            onClick={() => toggle?.()}
          >
            <HamburgerMenuIcon />
          </button>
        </div>
      </header>
      <HamburgerMenu global={global} onClose={onClose} />
    </>
  );
};

export default Navbar;
