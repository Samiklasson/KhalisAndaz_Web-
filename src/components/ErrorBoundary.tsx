import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F0] text-[#1B3022] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#F5EFE4] border border-[#DDD0B8] rounded-sm p-8 text-center">
            <h1 className="font-serif text-3xl font-semibold text-[#1B3022]">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm text-[#5C3A21] leading-relaxed">
              We hit an unexpected issue while loading KhalisAndaz. Your saved bag is
              safe on this device.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-3 text-sm font-semibold text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
