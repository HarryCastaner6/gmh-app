import React, { Component, ErrorInfo, ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";
import { reportError } from "@/lib/errorReporter";

interface Props {
  children: ReactNode;
  title?: string;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class RouteErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("RouteErrorBoundary caught error:", error, errorInfo);
    this.setState({ errorInfo });
    
    // Report error to admin via edge function
    reportError(error, {
      componentStack: errorInfo.componentStack || undefined,
      context: `RouteErrorBoundary: ${this.props.title || 'Unknown Route'}`,
      errorType: 'frontend'
    });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-4 py-10">
            <Card className="border-destructive/30 bg-destructive/5 max-w-3xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  {this.props.title || "Something went wrong"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {this.props.fallbackMessage ||
                    "This page crashed while rendering. The details below will help us fix it."}
                </p>

                {this.state.error && (
                  <div className="bg-muted/50 p-3 rounded text-xs font-mono overflow-auto max-h-40">
                    {this.state.error.message}
                  </div>
                )}

                {this.state.errorInfo?.componentStack && (
                  <div className="bg-muted/50 p-3 rounded text-xs font-mono overflow-auto max-h-60 whitespace-pre-wrap">
                    {this.state.errorInfo.componentStack}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={this.handleReset}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Try Again
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.location.reload()}
                  >
                    Refresh Page
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
