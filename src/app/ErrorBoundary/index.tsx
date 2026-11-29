import { Component, type ErrorInfo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { CloudAlert } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { CHUNK_RELOAD_KEY } from "@/constants/storage-keys";

const STALE_CHUNK_PATTERN =
  /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed/i;

interface ErrorBoundaryImplProps {
  resetKey: string;
  children: ReactNode;
}

interface ErrorBoundaryImplState {
  error: Error | null;
}

/** Chunk lama setelah deploy baru: reload sekali per sesi tab supaya dapat file terbaru. */
function reloadOnceForStaleChunk(error: Error): boolean {
  if (!STALE_CHUNK_PATTERN.test(error.message)) return false;
  try {
    if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) return false;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

class ErrorBoundaryImpl extends Component<ErrorBoundaryImplProps, ErrorBoundaryImplState> {
  state: ErrorBoundaryImplState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryImplState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (reloadOnceForStaleChunk(error)) return;
    console.error("Unhandled render error", error, info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryImplProps) {
    // Pindah halaman → bersihkan error tanpa remount seluruh app.
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  private handleRetry = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-dvh items-center justify-center p-4">
        <div
          role="alert"
          className="flex w-full max-w-md flex-col items-center gap-4 rounded-card bg-surface p-8 text-center shadow-pop"
        >
          <div className="flex size-16 items-center justify-center rounded-full bg-danger-soft text-danger-text [&_svg]:size-8">
            <CloudAlert aria-hidden />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold">Terjadi kesalahan</h1>
            <p className="text-sm text-text-2">
              Halaman tidak dapat ditampilkan. Coba lagi, atau muat ulang halaman.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={this.handleRetry}>
              Coba lagi
            </Button>
            <Button onClick={() => window.location.reload()}>Muat ulang</Button>
          </div>
        </div>
      </div>
    );
  }
}

export function ErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundaryImpl resetKey={pathname}>{children}</ErrorBoundaryImpl>;
}
