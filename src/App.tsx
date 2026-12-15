import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import SellerDashboardLayout from "./components/layout/SellerDashboardLayout";
import AdminLayout from "./components/layout/AdminLayout";
import RoleSwitcher from "./components/RoleSwitcher";
import { useAuthStore } from "./store/authStore";
import { useCategoriesStore } from "./store/categoriesStore";
import { useCitiesStore } from "./store/citiesStore";
import { useProjectsStore } from "./store/projectsStore";
import { useProductsStore } from "./store/productsStore";
import { useReviewsStore } from "./store/reviewsStore";

import HomeScreen from "./screens/home/HomeScreen";
import ExploreScreen from "./screens/explore/ExploreScreen";
import CategoryLandingScreen from "./screens/category/CategoryLandingScreen";
import ShopScreen from "./screens/shop/ShopScreen";
import ProductDetailScreen from "./screens/product/ProductDetailScreen";
import JoinWizardScreen from "./screens/join/JoinWizardScreen";
import LoginScreen from "./screens/auth/LoginScreen";
import ResetPasswordScreen from "./screens/auth/ResetPasswordScreen";
import LegalScreen from "./screens/info/LegalScreen";
import FaqScreen from "./screens/info/FaqScreen";
import ContactScreen from "./screens/info/ContactScreen";
import ReportAbuseScreen from "./screens/info/ReportAbuseScreen";
import AccountScreen from "./screens/account/AccountScreen";
import NotFoundScreen from "./screens/NotFoundScreen";

import DashboardHome from "./screens/dashboard/DashboardHome";
import DashboardProducts from "./screens/dashboard/DashboardProducts";
import DashboardProductForm from "./screens/dashboard/DashboardProductForm";
import DashboardReviews from "./screens/dashboard/DashboardReviews";
import DashboardShopSettings from "./screens/dashboard/DashboardShopSettings";
import DashboardStats from "./screens/dashboard/DashboardStats";

import AdminOverview from "./screens/admin/AdminOverview";
import AdminProjects from "./screens/admin/AdminProjects";
import AdminProjectDetail from "./screens/admin/AdminProjectDetail";
import AdminCategories from "./screens/admin/AdminCategories";
import AdminCities from "./screens/admin/AdminCities";
import AdminBanners from "./screens/admin/AdminBanners";
import AdminFeatured from "./screens/admin/AdminFeatured";
import AdminReports from "./screens/admin/AdminReports";
import AdminSettings from "./screens/admin/AdminSettings";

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
    <>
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

      <RoleSwitcher />
    </>
  );
}
