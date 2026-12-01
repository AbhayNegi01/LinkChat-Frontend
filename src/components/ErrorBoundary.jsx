import { Component } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: "" };
    }

    static getDerivedStateFromError() {
        return {
            hasError: true,
            errorMessage: "Something unexpected happened. Please refresh the page and try again.",
        };
    }

    handleReset = () => {
        this.setState({ hasError: false, errorMessage: "" });
        window.location.assign("/");
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-base-200 flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-base-100 border border-base-300 rounded-2xl p-8 text-center shadow-sm space-y-4">
                        <div className="mx-auto size-12 rounded-xl bg-error/10 text-error flex items-center justify-center">
                            <AlertTriangle className="size-6" />
                        </div>
                        <h1 className="text-xl font-semibold">Something went wrong</h1>
                        <p className="text-sm text-base-content/70">
                            {this.state.errorMessage}
                        </p>
                        <button
                            type="button"
                            onClick={this.handleReset}
                            className="btn btn-primary btn-sm gap-2"
                        >
                            <RotateCcw className="size-4" />
                            Reload LinkChat
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
