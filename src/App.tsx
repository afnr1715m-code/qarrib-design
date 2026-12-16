import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import SellerDashboardLayout from "./components/layout/SellerDashboardLayout";
import AdminLayout from "./components/layout/AdminLayout";
import { useAuthStore } from "./store/authStore";
import { useCategoriesStore } from "./store/categoriesStore";
import { useCitiesStore } from "./store/citiesStore";
import { useProjectsStore } from "./store/projectsStore";
import { useProductsStore } from "./store/productsStore";
import { useReviewsStore } from "./store/reviewsStore";
import { PageSkeleton } from "./components/ui/Skeleton";

import HomeScreen from "./screens/home/HomeScreen";
import ExploreScreen from "./screens/explore/ExploreScreen";
import CategoryLandingScreen from "./screens/category/CategoryLandingScreen";
import ShopScreen from "./screens/shop/ShopScreen";
import ProductDetailScreen from "./screens/product/ProductDetailScreen";
import NotFoundScreen from "./screens/NotFoundScreen";
const JoinWizardScreen = lazy(() => import("./screens/join/JoinWizardScreen"));
const LoginScreen = lazy(() => import("./screens/auth/LoginScreen"));
const ResetPasswordScreen = lazy(() => import("./screens/auth/ResetPasswordScreen"));
const LegalScreen = lazy(() => import("./screens/info/LegalScreen"));
const FaqScreen = lazy(() => import("./screens/info/FaqScreen"));
const ContactScreen = lazy(() => import("./screens/info/ContactScreen"));
const ReportAbuseScreen = lazy(() => import("./screens/info/ReportAbuseScreen"));
const AccountScreen = lazy(() => import("./screens/account/AccountScreen"));

const DashboardHome = lazy(() => import("./screens/dashboard/DashboardHome"));
const DashboardProducts = lazy(() => import("./screens/dashboard/DashboardProducts"));
const DashboardProductForm = lazy(() => import("./screens/dashboard/DashboardProductForm"));
const DashboardReviews = lazy(() => import("./screens/dashboard/DashboardReviews"));
const DashboardShopSettings = lazy(() => import("./screens/dashboard/DashboardShopSettings"));
const DashboardStats = lazy(() => import("./screens/dashboard/DashboardStats"));

const AdminOverview = lazy(() => import("./screens/admin/AdminOverview"));
const AdminProjects = lazy(() => import("./screens/admin/AdminProjects"));
const AdminProjectDetail = lazy(() => import("./screens/admin/AdminProjectDetail"));
const AdminCategories = lazy(() => import("./screens/admin/AdminCategories"));
const AdminCities = lazy(() => import("./screens/admin/AdminCities"));
const AdminBanners = lazy(() => import("./screens/admin/AdminBanners"));
const AdminFeatured = lazy(() => import("./screens/admin/AdminFeatured"));
const AdminReports = lazy(() => import("./screens/admin/AdminReports"));
const AdminSettings = lazy(() => import("./screens/admin/AdminSettings"));

export default function App() {
  useEffect(() => {
    useAuthStore.getState().init();
    Promise.all([useCategoriesStore.getState().fetchCategories(), useCitiesStore.getState().fetchCities()]).then(() => {
      useProjectsStore.getState().fetchProjects();
      useProductsStore.getState().fetchProducts();
    });
    useReviewsStore.getState().fetchRatingSummaries();
  }, []);

  return (
    // Public browsing pages load with the app; dashboards, admin and the
    // less-visited pages are split into their own files and fetched on demand.
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomeScreen />} />
          <Route path="explore" element={<ExploreScreen />} />
          <Route path="category/:categoryId" element={<CategoryLandingScreen />} />
          <Route path="shop/:slug" element={<ShopScreen />} />
          <Route path="shop/:slug/product/:productId" element={<ProductDetailScreen />} />
          <Route path="join" element={<JoinWizardScreen />} />
          <Route path="login" element={<LoginScreen />} />
          <Route path="reset-password" element={<ResetPasswordScreen />} />
          <Route path="terms" element={<LegalScreen doc="terms" />} />
          <Route path="privacy" element={<LegalScreen doc="privacy" />} />
          <Route path="faq" element={<FaqScreen />} />
          <Route path="contact" element={<ContactScreen />} />
          <Route path="report" element={<ReportAbuseScreen />} />
          <Route path="account" element={<AccountScreen />} />
          <Route path="*" element={<NotFoundScreen />} />
        </Route>

        <Route path="dashboard" element={<SellerDashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="products" element={<DashboardProducts />} />
          <Route path="products/new" element={<DashboardProductForm />} />
          <Route path="products/:id/edit" element={<DashboardProductForm />} />
          <Route path="reviews" element={<DashboardReviews />} />
          <Route path="shop" element={<DashboardShopSettings />} />
          <Route path="stats" element={<DashboardStats />} />
        </Route>

        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="projects/:id" element={<AdminProjectDetail />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="cities" element={<AdminCities />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="featured" element={<AdminFeatured />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
