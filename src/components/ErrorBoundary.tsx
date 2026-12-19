import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error;
      }
    } catch {
      // Keep original message
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NOCTERA ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#100D0F] text-[#F5EEE8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#38221F] bg-[#191416] p-8 md:p-10 text-center space-y-5">
            <p className="font-editorial text-2xl tracking-[0.22em] text-[#F5EEE8]">
              NOCTERA
            </p>
            <h1 className="font-editorial text-3xl text-[#F5EEE8]">
              Something interrupted your visit
            </h1>
            <p className="text-sm text-[#C9B8AB] leading-relaxed break-words">
              {this.state.message}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 bg-[#720D27] hover:bg-[#9B1235] text-[#F5EEE8] text-sm font-medium transition-colors cursor-pointer"
              >
                Reload Store
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
