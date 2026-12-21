import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Erro inesperado ao carregar a interface.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let friendly = 'Ocorreu uma instabilidade ao carregar esta tela.';
      if (
        this.state.errorMessage.includes('Missing or insufficient permissions') ||
        this.state.errorMessage.includes('permission-denied')
      ) {
        friendly =
          'Você não tem permissão para concluir esta operação ou sua sessão precisa ser renovada.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF6EF] px-4 py-16 text-[#222222]">
          <div className="w-full max-w-lg border border-[#E6DFD3] bg-[#FFFFFF] p-8 sm:p-10">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
              CLC Imobiliária
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#222222]">
              Não foi possível concluir a ação
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4A4844]">{friendly}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex min-h-[44px] items-center bg-[#222222] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835]"
              >
                Recarregar página
              </button>
              <a
                href="/"
                className="inline-flex min-h-[44px] items-center border border-[#222222] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] hover:bg-[#FAF6EF]"
              >
                Voltar ao início
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
