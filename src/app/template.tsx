import { ViewTransition } from "react";

export default function RootTemplate({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition
      enter={{
        "nav-forward": "page-fade",
        "nav-back": "page-fade",
        default: "none",
      }}
      exit={{
        "nav-forward": "page-fade",
        "nav-back": "page-fade",
        default: "none",
      }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
