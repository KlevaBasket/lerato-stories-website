import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ReaderClient from "./ReaderClient";

export const metadata = {
  title: "Read free — Lerato Stories",
  description: "Read the free chapters of a Lerato Stories romance right here, then keep reading in the app.",
};

export default function ReadPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#100408" }}>
      <Navbar />
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "96px 16px 60px" }}>
        <ReaderClient />
        <Footer />
      </div>
    </main>
  );
}
