import { GetServerSideProps } from "next";
import Seo from "@components/seo";

import { client } from "@client";
import { getItemQuery, getItemsQuery } from "@utils/groq-helper";
import { cachePage, getLayoutGlobal } from "@utils/server-helper";
import { PortableText } from "@portabletext/react";
import { components } from "@components/components";
import { PublishingLink } from "@interfaces/sanity/PublishingLink";
import { PublishingLinksPageProps } from "@interfaces/PublishingLinksPageProps";

const PublishingLinks = ({
  configuration,
  publishingLinks,
}: PublishingLinksPageProps) => {
  return (
    <>
      <Seo
        title={`Publishing Links | BoSacks`}
        description="Publishing industry links and resources recommended by BoSacks."
        path="/publishing-links"
      />
      <section className="container flex justify-center text-center publishing">
        <div>
          <div className="mb-5">
            <PortableText
              value={configuration.publishingLinksDescription}
              components={components}
            />
          </div>
          {publishingLinks &&
            publishingLinks.map((publishingLink) => {
              return (
                <div key={publishingLink._id} className="mb-5">
                  <a
                    href={publishingLink.link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {publishingLink.title}
                  </a>
                </div>
              );
            })}
        </div>
      </section>
    </>
  );
};

export default PublishingLinks;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const [configuration, publishingLinks, global] = await Promise.all([
    client.fetch<Global>(...getItemQuery("global")),
    client.fetch<PublishingLink[]>(...getItemsQuery("publishingLink")),
    getLayoutGlobal(),
  ]);
  cachePage(res);
  return {
    props: { configuration, publishingLinks, global },
  };
};
