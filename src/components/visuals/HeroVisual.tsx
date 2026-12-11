import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import Topology2D from "./Topology2D";
import { setVisualMode, useVisualMode } from "./visual-mode";
import type { Lang } from "../../i18n/content";

const labels = {
  id: {
    title: "Topologi / 01",
    group: "Pilih tampilan visual",
    aria3d: "Tampilkan visual 3D di seluruh halaman",
    aria2d: "Tampilkan visual 2D di seluruh halaman",
    title3d: "Tampilkan 3D di seluruh halaman",
    title2d: "Tampilkan 2D di seluruh halaman",
    stage: "Visual topologi layanan: satu inti server dengan tiga node, web, Docker, dan IoT.",
    hover: "Gerakkan kursor untuk memiringkan",
    touch: "Sentuh dan geser untuk memiringkan",
    flat: "Diagram ringan tanpa WebGL",
    active3d: "3D aktif / seluruh halaman",
    core: "1 inti / 3 node",
  },
  en: {
    title: "Topology / 01",
    group: "Choose visual mode",
    aria3d: "Show the 3D visual across the page",
    aria2d: "Show the 2D visual across the page",
    title3d: "Show 3D across the page",
    title2d: "Show 2D across the page",
    stage: "Service topology visual: one server core with three nodes, web, Docker, and IoT.",
    hover: "Move the cursor to tilt",
    touch: "Touch and drag to tilt",
    flat: "Lightweight diagram without WebGL",
    active3d: "3D active / whole page",
    core: "1 core / 3 nodes",
  },
} as const;

const StackCanvas = lazy(() => import("./StackCanvas"));

type Theme = "light" | "dark";

function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const read = () => {
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return theme;
}

class SceneBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("Visual 3D gagal dimuat, kembali ke mode 2D.", error, info);
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export default function HeroVisual({ lang = "id" }: { lang?: Lang }) {
  const copy = labels[lang];
  const mode = useVisualMode();
  const [inView, setInView] = useState(true);
  const [canHover, setCanHover] = useState(true);
  const theme = useTheme();
  const stage = useRef<HTMLDivElement>(null);
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const query = window.matchMedia("(hover: hover)");
    const update = () => setCanHover(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const node = stage.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="visual-frame" data-mode={mode}>
      <div className="visual-head">
        <span className="visual-title">{copy.title}</span>
        <div className="mode-switch" role="group" aria-label={copy.group}>
          <button
            type="button"
            data-visual-set="3d"
            aria-pressed={mode === "3d"}
            onClick={() => setVisualMode("3d")}
            aria-label={copy.aria3d}
            title={copy.title3d}
          >
            3D
          </button>
          <button
            type="button"
            data-visual-set="2d"
            aria-pressed={mode === "2d"}
            onClick={() => setVisualMode("2d")}
            aria-label={copy.aria2d}
            title={copy.title2d}
          >
            2D
          </button>
        </div>
      </div>

      <div
        className="visual-stage"
        ref={stage}
        role="img"
        aria-label={copy.stage}
      >
        {mode === "3d" ? (
          <Suspense fallback={<Topology2D lang={lang} />}>
            <SceneBoundary onError={() => setVisualMode("2d")}>
              <StackCanvas theme={theme} active={inView} reduced={reduced} />
            </SceneBoundary>
          </Suspense>
        ) : (
          <div className="visual-2d">
            <Topology2D lang={lang} />
          </div>
        )}
      </div>

      <div className="visual-caption">
        <span>
          {mode === "3d"
            ? canHover
              ? copy.hover
              : copy.touch
            : copy.flat}
        </span>
        <span>{mode === "3d" ? copy.active3d : copy.core}</span>
      </div>
    </div>
  );
}
