import { Link } from "react-router-dom";

const NotFound = () => (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center p-6 text-center space-y-3">
        <p className="text-5xl font-bold text-primary">404</p>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-base-content/60 max-w-sm">
            The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary btn-sm mt-2">
            Back to LinkChat
        </Link>
    </div>
);

export default NotFound;
