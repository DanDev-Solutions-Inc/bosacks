import { useEffect, useState } from "react";

import { client } from "@client";
import { Global } from "@interfaces/sanity/Global";
import { getItemQuery } from "@utils/groq-helper";

// Shared so the navbar and footer make one request between them.
let request: Promise<Global> | undefined;

const fetchGlobal = () => {
  request ??= client.fetch<Global>(...getItemQuery("global")).catch((e) => {
    request = undefined;
    throw e;
  });
  return request;
};

const useGlobal = () => {
  const [global, setGlobal] = useState<Global>();

  useEffect(() => {
    let isMounted = true;
    fetchGlobal()
      .then((result) => isMounted && setGlobal(result))
      // The layout still works without the social and subscribe links.
      .catch((e) => console.warn("Could not load site settings:", e.message));
    return () => {
      isMounted = false;
    };
  }, []);

  return global;
};

export default useGlobal;
