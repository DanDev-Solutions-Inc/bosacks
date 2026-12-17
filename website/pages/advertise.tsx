import { GetServerSideProps } from "next";
import Seo from "@components/seo";

import { client } from "@client";
import { getItemQuery } from "@utils/groq-helper";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";
import { PortableText } from "@portabletext/react";
import { components } from "@components/components";
import { AdvertisePageProps } from "@interfaces/AdvertisePageProps";

const Advertise = ({ configuration }: AdvertisePageProps) => {
  return (
    <>
      <Seo
        title={`Advertise | BoSacks`}
        description="Advertise with BoSacks and reach publishing executives, editors and media professionals through the Heard on the Web newsletter."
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
