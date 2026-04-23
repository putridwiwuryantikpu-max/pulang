
import React from 'react';
import { Component, ErrorInfo, ReactNode } from 'react';
import { Card, CardHeader, CardContent, Button } from './ui/ShadcnComponents';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Terjadi kesalahan sistem yang tidak terduga.";
      let errorDetail = this.state.error?.message || "";

      // Check if it's a Firestore JSON error
      try {
        if (errorDetail.startsWith('{') && errorDetail.endsWith('}')) {
          const parsed = JSON.parse(errorDetail);
          if (parsed.error === "Missing or insufficient permissions.") {
            errorMessage = "Akses Ditolak: Anda tidak memiliki izin untuk melihat data ini.";
            errorDetail = `Operasi: ${parsed.operationType} pada jalur '${parsed.path}'`;
          }
        }
      } catch (e) {
        // Not a JSON error, keep default
      }

      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <Card className="max-w-md w-full border-none shadow-md bg-white overflow-hidden rounded-app">
            <div className="h-1 bg-red-500" />
            <CardHeader 
              title="Terjadi Kesalahan" 
              description={errorMessage}
              className="pb-2"
            />
            <CardContent className="space-y-6 pt-4">
              <div className="flex items-center gap-4 p-4 bg-red-50 rounded-md border border-red-100">
                <AlertTriangle className="text-red-600 shrink-0" size={24} />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-red-900 uppercase tracking-widest mb-1">Detail Teknis</p>
                  <p className="text-[10px] text-red-700 font-mono break-all leading-relaxed uppercase">
                    {errorDetail}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <Button 
                  onClick={this.handleReset}
                  variant="primary"
                  className="w-full gap-2 h-12 uppercase tracking-widest text-[10px] font-black"
                >
                  <RefreshCcw size={16} />
                  Muat Ulang Aplikasi
                </Button>
                <p className="text-[10px] text-center text-slate-400 font-medium uppercase tracking-widest">
                  Hubungi Admin IT jika masalah berlanjut.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
