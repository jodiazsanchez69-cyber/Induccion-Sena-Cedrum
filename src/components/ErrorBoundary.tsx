import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ocurrió un error inesperado en la aplicación.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8F7] dark:bg-[#0B120E] p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#131D17] border border-[#DCE3DE] dark:border-[#26352C] rounded-xl p-6 space-y-4">
            <h1 className="text-lg font-bold text-[#0F1A14] dark:text-[#EDF2EE]">
              Se interrumpió la vista temporalmente
            </h1>
            <p className="text-sm text-[#425249] dark:text-[#B9C7BF] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#2A7D00] hover:bg-[#236900] rounded-lg transition-colors cursor-pointer"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
