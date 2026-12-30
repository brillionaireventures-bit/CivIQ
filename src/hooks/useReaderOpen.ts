import { createContext, useContext } from "react";

/** True for a feed that sits underneath an open article. */
export const ReaderOpenContext = createContext(false);
export const useReaderOpen = () => useContext(ReaderOpenContext);
