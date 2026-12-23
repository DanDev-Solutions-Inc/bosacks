import { GetStaticProps } from "next";
import Seo from "@components/seo";

import { client } from "@client";
import { getItemQuery } from "@utils/groq-helper";
import { getLayoutGlobal, revalidate } from "@utils/server-helper";
import { PortableText } from "@portabletext/react";
import { components } from "@components/components";
import { AdvertisePageProps } from "@interfaces/AdvertisePageProps";

const Advertise = ({ configuration }: AdvertisePageProps) => {
  return (
    <>
      <Seo
        title={`Advertise | BoSacks`}
        description="Reach publishing executives, editors and media professionals by advertising in the Heard on the Web newsletter."
        path="/advertise"
      />
      <section className="container advertise">
        <div>
          <PortableText
            value={configuration.advertiseDescription}
            components={components}
          />
        </div>
      </section>
    </>
  );
};

export default Advertise;

export const getStaticProps: GetStaticProps = async () => {
  const [configuration, global] = await Promise.all([
    client.fetch<Global>(...getItemQuery("global")),
    getLayoutGlobal(),
  ]);
  return {
    props: { configuration, global },
    revalidate: revalidate.page,
  };
};
