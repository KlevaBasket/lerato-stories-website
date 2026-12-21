import ReaderClient from "./ReaderClient";

export const metadata = {
  title: "Read free — Lerato Stories",
  description: "Read the free chapters of a Lerato Stories romance right here, then keep reading in the app.",
};

// Full-screen reader, like the app: no website menu or footer.
export default function ReadPage() {
  return <ReaderClient />;
}
