import { Component, type ReactNode } from "react";

interface State {
  failed: boolean;
}

export class AppErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[CivIQ] unhandled render error", error);
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="mx-auto max-w-lg space-y-5 p-8">
          <h1 className="text-2xl font-bold text-foreground">Let’s get you back on track.</h1>
          <p className="text-muted-foreground">
            CivIQ couldn’t open this screen. Your saved progress hasn’t been cleared.
          </p>
          <button
            className="rounded-lg bg-primary px-5 py-3 text-primary-foreground"
            onClick={() => window.location.assign("/")}
          >
            Return home
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
