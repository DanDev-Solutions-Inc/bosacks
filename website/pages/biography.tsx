import { GetServerSideProps } from "next";
import Image from "next/image";

import { urlFor } from "@utils/image-helper";
import { client } from "@client";
import { BiographyPageProps } from "@interfaces/BiographyPageProps";
import { getItemQuery } from "@utils/groq-helper";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";
import Button from "@components/button";
import SocialLinks from "@components/social-links";
import { Global } from "@interfaces/sanity/Global";
import Seo from "@components/seo";
import { PortableText } from "@portabletext/react";
import { components } from "@components/components";
import { getBiographyJsonLd } from "@utils/seo-helper";

const Biography = ({ configuration }: BiographyPageProps) => {
  return (
    <>
      <Seo
        title={`Biography | BoSacks`}
        description="Who is BoSacks? Bob Sacks has worked in printing and publishing since 1972, from High Times to McCall’s and Time Inc., and is in the Publishing Hall of Fame."
        path="/biography"
        jsonLd={getBiographyJsonLd(urlFor(configuration.avatarImage).url())}
      />
      <h1 className="sr-only">BoSacks Biography</h1>
      <section className="container">
        <div>
          <Image
            src={urlFor(configuration.avatarImage).url()}
            alt="Bob “BoSacks” Sacks"
            width={180}
            height={180}
            priority
            className="mx-auto mb-8 h-[180px] w-[180px] rounded-full object-cover"
          />
          <div className="text-[16px] text-[#333]">
            <PortableText value={configuration.bio} components={components} />
          </div>
          <div className="mt-10 flex flex-col items-center gap-6">
            <SocialLinks global={configuration} />
            <Button text="Browse Articles" href="/articles" />
          </div>
        </div>
      </section>
    </>
  );
};

export default Biography;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [configuration, global] = await Promise.all([
    client.fetch<Global>(...getItemQuery("global")),
    getLayoutGlobal(),
  ]);
  cachePage(res);
  return {
    props: { configuration, global },
  };
};
