import Head from "next/head";
import { generateNextSeo, NextSeoProps } from "next-seo/pages";

const Seo = (props: NextSeoProps) => <Head>{generateNextSeo(props)}</Head>;

export default Seo;
