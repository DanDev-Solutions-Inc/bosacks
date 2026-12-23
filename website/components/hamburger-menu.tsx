import React, { useContext, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { slide as SlideMenu } from "react-burger-menu";

import { HamburgerMenuContext } from "../context/hamburger-menu-context";
import { HamburgerMenuProps } from "@interfaces/HamburgerMenuProps";
import { navLinks } from "@utils/constants";
import useWindowSize from "../hooks/useWindowSize";
import Button from "./button";
import { CloseMenuIcon } from "./icons";
import LogoLink from "./logo-link";
import SocialLinks from "./social-links";

const Menu = SlideMenu as unknown as React.ComponentType<any>;

// Tailwind's `md` breakpoint, where the navbar shows its own links.
const desktopWidth = 768;

const HamburgerMenu = ({ onClose, global }: HamburgerMenuProps) => {
  const { isOpen } = useContext(HamburgerMenuContext);
  const { windowSize } = useWindowSize();
  const { pathname } = useRouter();

  useEffect(() => {
    if (windowSize.width >= desktopWidth) {
      onClose();
    }
  }, [windowSize.width, onClose]);

  return (
    <Menu
      isOpen={isOpen}
      right
      id="HamburgerMenu"
      pageWrapId="page-wrap"
      outerContainerId="outer-container"
      onClose={onClose}
      width="100%"
    >
      <div inert={!isOpen} data-track-area="mobile menu">
        <div className="border-b border-neutral-200">
          <div className="container flex h-20 items-center justify-between">
            <LogoLink onClick={onClose} />
            <button
              type="button"
              className="-mr-2 flex h-10 w-10 items-center justify-center"
              aria-label="Close menu"
              onClick={onClose}
            >
              <CloseMenuIcon />
            </button>
          </div>
        </div>
        <nav
          className="container flex flex-col items-center gap-8 py-8"
          aria-label="Mobile"
        >
          <ul className="w-full space-y-2 text-center text-2xl">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onClose}
                  aria-current={pathname === href ? "page" : undefined}
                  className="flex h-14 items-center justify-center transition-colors hover:text-primary aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <Button
            text="Subscribe"
            href={global?.subscribeLink}
            disabled={!global}
            className="h-12 w-full"
          />
          <SocialLinks global={global} />
        </nav>
      </div>
    </Menu>
  );
};

export default HamburgerMenu;
