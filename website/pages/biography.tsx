import { GetServerSideProps } from "next";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";

import { urlFor } from "@utils/image-helper";
import { client } from "@client";
import { BiographyPageProps } from "@interfaces/BiographyPageProps";
import { getItemQuery } from "@utils/groq-helper";
import { LinkedIn, Twitter } from "@components/icons";
import Seo from "@components/seo";
import { PortableText } from "@portabletext/react";
import { components } from "@components/components";
import { getBiographyJsonLd } from "@utils/seo-helper";

const Button = dynamic(() => import("@components/button"));

const Biography = ({ configuration }: BiographyPageProps) => {
  const router = useRouter();

  return (
    <>
      <Seo
        title={`Biography | BoSacks`}
        description="Who is BoSacks? Bob Sacks has worked in printing and publishing since 1972, from High Times to McCall’s and Time Inc., and is in the Publishing Hall of Fame."
        path="/biography"
        jsonLd={getBiographyJsonLd(urlFor(configuration.avatarImage).url())}
      />
      <h1 className="sr-only">BoSacks Biography</h1>
      <section className="container mt-40">
        <div className="">
          <Image
            src={urlFor(configuration.avatarImage).url()}
            alt="Bob “BoSacks” Sacks"
            width={180}
            height={180}
            priority
            className="rounded-full mx-auto mb-8"
          />
          <div className="text-[16px] text-[#333]">
            <PortableText value={configuration.bio} components={components} />
          </div>
          <ul className="flex justify-center mt-10 space-x-4">
            <li>
              <a href={configuration.twitter} aria-label="BoSacks on Twitter">
                <Twitter size="lg" />
              </a>
            </li>
            <li>
              <a href={configuration.linkedIn} aria-label="BoSacks on LinkedIn">
                <LinkedIn size="lg" />
              </a>
            </li>
          </ul>
          <div className="max-w-[150px] mx-auto mt-8">
            <Button
              text="Browse Articles"
              onClick={() => router.push("/articles")}
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default Biography;

export const getServerSideProps: GetServerSideProps = async (_context) => {
  const configuration: Global = await client.fetch(...getItemQuery("global"));
  return {
    props: { configuration },
  };
};
