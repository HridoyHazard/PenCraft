import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ErrorBoundary from "./components/ErrorBoundary";
import Footer from "./components/Footer";
import { PageLoader } from "./components/Loader";
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";
import ScrollToTop from "./components/ScrollToTop";

const HomeScreen = lazy(() => import("./screens/HomeScreen"));
const Login = lazy(() => import("./screens/Login"));
const Register = lazy(() => import("./screens/Register"));
const AuthorList = lazy(() => import("./screens/AuthorList"));
const AuthorProfile = lazy(() => import("./screens/AuthorProfile"));
const AboutUs = lazy(() => import("./screens/AboutUs"));
const ContactUs = lazy(() => import("./screens/ContactUs"));
const CreateArticle = lazy(() => import("./screens/CreateArticle"));
const ArticleEdit = lazy(() => import("./screens/ArticleEdit"));
const ViewArticle = lazy(() => import("./screens/ViewArticle"));
const DashboardLayout = lazy(() => import("./screens/Dashboard/Layout"));
const Dashboard = lazy(() => import("./screens/Dashboard/Dashboard"));
const ArticleList = lazy(() => import("./screens/ArticleList"));
const ProfileScreen = lazy(() => import("./screens/ProfileScreen"));
const LegalPage = lazy(() => import("./screens/LegalPage"));
const NotFound = lazy(() => import("./screens/NotFound"));

const App = () => (
  <ErrorBoundary>
    <ScrollToTop />
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-paper-50"
    >
      Skip to content
    </a>
    <Navbar />
    <main id="main-content" className="min-h-[60vh]">
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/authors" element={<AuthorList />} />
          <Route path="/authors/:id" element={<AuthorProfile />} />
          <Route path="/article/view/:id" element={<ViewArticle />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />

          <Route element={<PrivateRoute />}>
            <Route path="/create" element={<CreateArticle />} />
            <Route path="/article/:id/edit" element={<ArticleEdit />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="articles" element={<ArticleList />} />
              <Route path="profile" element={<ProfileScreen />} />
              <Route
                path="articlelist"
                element={<Navigate to="/dashboard/articles" replace />}
              />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </main>
    <Footer />
    <ToastContainer
      position="bottom-right"
      autoClose={3500}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      pauseOnHover
      draggable
      limit={3}
      theme="light"
    />
  </ErrorBoundary>
);

export default App;
