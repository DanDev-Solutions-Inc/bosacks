import { useContext, useEffect, useState } from "react";

import { client } from "@client";
import { Global } from "@interfaces/sanity/Global";
import { getLayoutQuery } from "@utils/groq-helper";
import { GlobalContext } from "../context/global-context";

// Shared so the navbar and footer make one request between them.
let request: Promise<Global> | undefined;

const fetchGlobal = () => {
  request ??= client.fetch<Global>(...getLayoutQuery()).catch((e) => {
    request = undefined;
    throw e;
  });
  return request;
};

const useGlobal = () => {
  const initial = useContext(GlobalContext);
  const [global, setGlobal] = useState<Global>();

  useEffect(() => {
    if (initial) return;
    let isMounted = true;
    fetchGlobal()
      .then((result) => isMounted && setGlobal(result))
      // The layout still works without the social and subscribe links.
      .catch((e) => console.warn("Could not load site settings:", e.message));
    return () => {
      isMounted = false;
    };
  }, [initial]);

  return initial ?? global;
};

export default useGlobal;
