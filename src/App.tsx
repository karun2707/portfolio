import { lazy, Suspense, useState } from "react";
import { AppContext } from "@/context/AppContext";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Cursor from "@/components/layout/Cursor";
import Loader from "@/components/layout/Loader";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Contributions from "@/components/sections/Contributions";
import TechStack from "@/components/sections/TechStack";

// below-the-fold sections load on demand
const GithubActivity = lazy(() => import("@/components/sections/GithubActivity"));
const Philosophy = lazy(() => import("@/components/sections/Philosophy"));
const Contact = lazy(() => import("@/components/sections/Contact"));

const Placeholder = ({ h }: { h: string }) => <div style={{ minHeight: h }} aria-hidden />;

export default function App() {
  const [ready, setReady] = useState(false);

  return (
    <AppContext.Provider value={{ ready }}>
      <SmoothScroll />
      <Cursor />
      <Loader onDone={() => setReady(true)} />
      <a
        href="#about"
        className="fixed left-4 top-4 z-[400] -translate-y-24 rounded-full bg-fg px-4 py-2 text-sm text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <About />
        <Contributions />
        <TechStack />
        <Suspense fallback={<Placeholder h="100vh" />}>
          <GithubActivity />
          <Philosophy />
          <Contact />
        </Suspense>
      </main>
      <Footer />
    </AppContext.Provider>
  );
}
