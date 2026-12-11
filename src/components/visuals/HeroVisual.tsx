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

export default function HeroVisual() {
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
        <span className="visual-title">Topologi / 01</span>
        <div className="mode-switch" role="group" aria-label="Pilih tampilan visual">
          <button
            type="button"
            data-visual-set="3d"
            aria-pressed={mode === "3d"}
            onClick={() => setVisualMode("3d")}
            aria-label="Tampilkan visual 3D di seluruh halaman"
            title="Tampilkan 3D di seluruh halaman"
          >
            3D
          </button>
          <button
            type="button"
            data-visual-set="2d"
            aria-pressed={mode === "2d"}
            onClick={() => setVisualMode("2d")}
            aria-label="Tampilkan visual 2D di seluruh halaman"
            title="Tampilkan 2D di seluruh halaman"
          >
            2D
          </button>
        </div>
      </div>

      <div
        className="visual-stage"
        ref={stage}
        role="img"
        aria-label="Visual topologi layanan: satu inti server dengan tiga node, web, Docker, dan IoT."
      >
        {mode === "3d" ? (
          <Suspense fallback={<Topology2D />}>
            <SceneBoundary onError={() => setVisualMode("2d")}>
              <StackCanvas theme={theme} active={inView} reduced={reduced} />
            </SceneBoundary>
          </Suspense>
        ) : (
          <div className="visual-2d">
            <Topology2D />
          </div>
        )}
      </div>

      <div className="visual-caption">
        <span>
          {mode === "3d"
            ? canHover
              ? "Gerakkan kursor untuk memiringkan"
              : "Sentuh dan geser untuk memiringkan"
            : "Diagram ringan tanpa WebGL"}
        </span>
        <span>{mode === "3d" ? "3D aktif / seluruh halaman" : "1 inti / 3 node"}</span>
      </div>
    </div>
  );
}
