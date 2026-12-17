import { createContext } from "react";

import { Global } from "@interfaces/sanity/Global";

// Site settings fetched on the server; empty on pages without them (the 404).
export const GlobalContext = createContext<Global | null | undefined>(
  undefined
);
