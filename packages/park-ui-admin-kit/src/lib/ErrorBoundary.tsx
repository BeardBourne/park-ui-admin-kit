// Ported from Shadcn Admin Kit (https://github.com/marmelab/shadcn-admin-kit), MIT.
import {
  Component,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';

export type FallbackProps = {
  error: Error;
  errorInfo?: ErrorInfo;
  resetErrorBoundary: () => void;
};

type ErrorBoundaryProps = {
  children?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
  FallbackComponent: ComponentType<FallbackProps>;
};

type ErrorBoundaryState = {
  error: Error | undefined;
  errorInfo: ErrorInfo | undefined;
};

/**
 * Minimal replacement for react-error-boundary, which sak imports directly but ra-core
 * only depends on transitively. Same `FallbackComponent` contract.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = {
    error: undefined,
    errorInfo: undefined,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error, errorInfo: undefined };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    this.setState({ errorInfo: info });
    this.props.onError?.(error, info);
  }

  resetErrorBoundary = () =>
    this.setState({ error: undefined, errorInfo: undefined });

  override render() {
    const { FallbackComponent } = this.props;
    return this.state.error ? (
      <FallbackComponent
        error={this.state.error}
        errorInfo={this.state.errorInfo}
        resetErrorBoundary={this.resetErrorBoundary}
      />
    ) : (
      this.props.children
    );
  }
}
