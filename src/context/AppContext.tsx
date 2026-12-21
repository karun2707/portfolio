import { createContext, useContext } from "react";

interface AppState {
  /** true once the opening loader has finished — hero choreography starts here */
  ready: boolean;
}
export const AppContext = createContext<AppState>({ ready: false });
export const useApp = () => useContext(AppContext);
