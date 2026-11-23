// The top of the app: wraps the whole site in the crash screen, the shared
// settings and the router, then shows the layout. You rarely need to edit this.
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { DiscoProvider } from "./context/DiscoContext";
import { A11yProvider } from "./context/A11yContext";
import SiteLayout from "./layout/SiteLayout";
import ErrorBoundary from "./components/ErrorBoundary";
import { useTypography } from "./hooks/useTypography";

export default function App() {
    useTypography();

    return (
        <ErrorBoundary>
            <A11yProvider>
                <DiscoProvider>
                    <Router>
                        <Routes>
                            <Route path="/*" element={<SiteLayout />} />
                        </Routes>
                    </Router>
                </DiscoProvider>
            </A11yProvider>
        </ErrorBoundary>
    );
}