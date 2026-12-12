import { PortableText } from "@portabletext/react";

import { components } from "./components";
import useGlobal from "../hooks/useGlobal";
import Link from "next/link";

const Footer = () => {
  const date = new Date();
  const year = date.getFullYear();

  const global = useGlobal();

  return (
    <div className="bg-primary text-white py-10 md:py-12">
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
                className="inline-block underline"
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
              <Link href="/articles" className="text-sm hover:underline">
                Browse Articles
              </Link>
            </li>
            <li>
              <Link href="/biography" className="text-sm hover:underline">
                Read Biography
              </Link>
            </li>
            <li>
              <Link href="/advertise" className="text-sm hover:underline">
                Advertise
              </Link>
            </li>
            <li>
              <Link
                href="/publishing-links"
                className="text-sm hover:underline"
              >
                Links
              </Link>
            </li>
            <li>
              <Link
                href="mailto:bo@bosacks.com"
                target="_blank"
                className="text-sm hover:underline"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="text-center text-xs mt-10 mb-0">
        Copyright ©{" "}
        <Link href="/" className="hover:underline">
          BoSacks
        </Link>{" "}
        {year}
      </p>
    </div>
  );
};

export default Footer;
