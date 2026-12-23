import { PortableText } from "@portabletext/react";

import { components } from "./components";
import useGlobal from "../hooks/useGlobal";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  const date = new Date();
  const year = date.getFullYear();

  const global = useGlobal();

  return (
    <div
      className="bg-primary text-white pt-10 pb-6 md:pt-12"
      data-track-area="footer"
    >
      <div className="container grid md:grid-cols-2 gap-10">
        <div>
          <h3 className="font-bold mb-3">BoSacks Newsletter - Since 1993</h3>
          <div className="text-sm">
            {global && (
              <PortableText
                value={global.footerDescription}
                components={components}
              />
            )}
            {global?.subscribeLink && (
              <a
                className="footer-link inline-block [--rest:100%]"
                href={global.subscribeLink}
                target="_blank"
                rel="noreferrer"
              >
                Subscribe for Free
              </a>
            )}
          </div>
        </div>
        <div>
          <h3 className="font-bold mb-3">BoSacks Speaks Out</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/articles" className="footer-link text-sm">
                Browse Articles
              </Link>
            </li>
            <li>
              <Link href="/biography" className="footer-link text-sm">
                Read Biography
              </Link>
            </li>
            <li>
              <Link href="/newsletter" className="footer-link text-sm">
                Newsletter
              </Link>
            </li>
            <li>
              <Link href="/advertise" className="footer-link text-sm">
                Advertise
              </Link>
            </li>
            <li>
              <Link
                href="/publishing-links"
                className="footer-link text-sm"
              >
                Links
              </Link>
            </li>
            <li>
              <Link
                href="mailto:bo@bosacks.com"
                target="_blank"
                className="footer-link text-sm"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="container mt-10">
        <div className="flex flex-col items-center gap-4 border-t border-white/20 pt-6 text-xs md:flex-row md:justify-between">
          <p className="mb-0">
            Copyright ©{" "}
            <Link href="/" className="footer-link">
              BoSacks
            </Link>{" "}
            {year}
          </p>
          <a
            href="https://www.dandev.solutions/work/bosacks"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 opacity-90 transition-opacity duration-300 hover:opacity-100"
          >
            Built by
            <Image
              src="/assets/dandev-logo-white.svg"
              alt="DanDev Solutions"
              width={120}
              height={24}
              unoptimized
            />
          </a>
        </div>
      </div>
    </div>
  );
};

export default Footer;
