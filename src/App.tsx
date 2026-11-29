import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import SplashScreen from "./components/SplashScreen";
import TabShellLayout from "./components/layout/TabShellLayout";
import HomeScreen from "./screens/home/HomeScreen";
import ExploreScreen from "./screens/explore/ExploreScreen";
import StoreScreen from "./screens/store/StoreScreen";
import ProductDetailScreen from "./screens/product/ProductDetailScreen";
import CartScreen from "./screens/cart/CartScreen";
import CheckoutScreen from "./screens/checkout/CheckoutScreen";
import CheckoutSuccessScreen from "./screens/checkout/CheckoutSuccessScreen";
import OrdersScreen from "./screens/orders/OrdersScreen";
import OrderDetailScreen from "./screens/orders/OrderDetailScreen";
import OrderTrackingScreen from "./screens/orders/OrderTrackingScreen";
import RateOrderScreen from "./screens/orders/RateOrderScreen";
import ReportProblemScreen from "./screens/orders/ReportProblemScreen";
import AccountScreen from "./screens/account/AccountScreen";
import LoginScreen from "./screens/account/LoginScreen";
import ProfileScreen from "./screens/account/ProfileScreen";
import AddressListScreen from "./screens/account/AddressListScreen";
import AddressFormScreen from "./screens/account/AddressFormScreen";
import FavoritesScreen from "./screens/account/FavoritesScreen";
import NotificationsScreen from "./screens/account/NotificationsScreen";
import PaymentMethodsScreen from "./screens/account/PaymentMethodsScreen";
import PaymentMethodFormScreen from "./screens/account/PaymentMethodFormScreen";
import HelpScreen from "./screens/account/HelpScreen";
import LegalScreen from "./screens/account/LegalScreen";
import JoinScreen from "./screens/account/JoinScreen";
import NotFoundScreen from "./screens/NotFoundScreen";
import ProductQuickView from "./components/ProductQuickView";
import { useUiStore } from "./store/uiStore";
import { PRODUCTS } from "./data/mock";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const quickViewProductId = useUiStore((s) => s.quickViewProductId);
  const closeQuickView = useUiStore((s) => s.closeQuickView);
  const quickViewProduct = quickViewProductId ? PRODUCTS.find((p) => p.id === quickViewProductId) ?? null : null;

  return (
    <main className="flex min-h-svh items-center justify-center bg-[#e9e3d6] p-0 sm:p-10">
      <div className="relative h-svh w-full overflow-hidden bg-warm-cream sm:h-[844px] sm:max-h-[92svh] sm:w-[390px] sm:rounded-[2.75rem] sm:shadow-float sm:ring-8 sm:ring-ink/90">
        <Routes>
          <Route element={<TabShellLayout />}>
            <Route index element={<HomeScreen />} />
            <Route path="explore" element={<ExploreScreen />} />
            <Route path="cart" element={<CartScreen />} />
            <Route path="orders" element={<OrdersScreen />} />
            <Route path="account" element={<AccountScreen />} />
          </Route>

          <Route path="store/:businessId" element={<StoreScreen />} />
          <Route path="product/:productId" element={<ProductDetailScreen />} />
          <Route path="checkout" element={<CheckoutScreen />} />
          <Route path="checkout/success/:orderGroupId" element={<CheckoutSuccessScreen />} />
          <Route path="orders/:orderId" element={<OrderDetailScreen />} />
          <Route path="orders/:orderId/tracking" element={<OrderTrackingScreen />} />
          <Route path="orders/:orderId/rate" element={<RateOrderScreen />} />
          <Route path="orders/:orderId/report" element={<ReportProblemScreen />} />
          <Route path="account/login" element={<LoginScreen />} />
          <Route path="account/profile" element={<ProfileScreen />} />
          <Route path="account/addresses" element={<AddressListScreen />} />
          <Route path="account/addresses/new" element={<AddressFormScreen />} />
          <Route path="account/addresses/:id/edit" element={<AddressFormScreen />} />
          <Route path="account/favorites" element={<FavoritesScreen />} />
          <Route path="account/notifications" element={<NotificationsScreen />} />
          <Route path="account/payment-methods" element={<PaymentMethodsScreen />} />
          <Route path="account/payment-methods/new" element={<PaymentMethodFormScreen />} />
          <Route path="account/help" element={<HelpScreen />} />
          <Route path="account/legal/:doc" element={<LegalScreen />} />
          <Route path="account/join/:role" element={<JoinScreen />} />

          <Route path="*" element={<NotFoundScreen />} />
        </Routes>

        <ProductQuickView product={quickViewProduct} onClose={closeQuickView} />

        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      </div>
    </main>
  );
}
