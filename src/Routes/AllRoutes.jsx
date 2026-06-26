import React from "react";
import { Route, Routes } from "react-router-dom";
import Homepage from "../Pages/Homepage/Homepage";
import { Login } from "../Pages/Accountpage/LoginPage";
import { AdminLogin } from "../Pages/Accountpage/AdminLogin";
import ForgotPassword from "../Pages/Accountpage/ForgotPassword";
import ProductPage from "../Pages/Productpage/ProductPage";
import Detailspage from "../Pages/Homepage/Detailspage";
import CartPage from "../Pages/Cartpage/Cartpage";
import Wishlist from "../Components/Wishlist";
import Knowmore from "../Components/Knowmore";
import Protected from "./Protected";
import ShippingDelivery from "../Pages/Support/ShippingDelivery";
import PaymentPage from "../Pages/Productpage/PaymentPage";
import Warranty from "../Pages/Support/Warranty";
import SupportCenter from "../Pages/Support/SupportCenter";
import Services from "../Pages/Support/Services";
import Contact from "../Components/Contact";
import ReviewRatingPage from "../Pages/Review/ReviewRatingPage";
import FeedbackPage from "../Pages/Support/FeedbackPage";
import AdminLayout from "../Components/Layouts/AdminLayout";
import AdminDashboard from "../Pages/Admin/AdminDashboard";
import AdminProducts from "../Pages/Admin/AdminProducts";
import AdminUsers from "../Pages/Admin/AdminUsers";
import AdminProtected from "./AdminProtected";
import OrderHistory from "../Pages/Checkoutpage/OrderHistory";
import UserReviews from "../Pages/Review/UserReviews";

import BikeMaintenanceTracker from "../Pages/BikeFeatures/BikeMaintenanceTracker";


const AllRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/productPage" element={<ProductPage />} />
      <Route path="/productPage/details/:id" element={<Detailspage />} />
      <Route path="/Wishlist" element={<Wishlist />} />
      <Route path="/CartPage" element={<CartPage />} />
      <Route path="/Knowmore" element={<Knowmore />} />
      <Route path="/shipping" element={<ShippingDelivery />} />
      <Route path="/warranty" element={<Warranty />} />
      <Route path="/support-center" element={<SupportCenter />} />
      <Route path="/services" element={<Services />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/ReviewRatingPage" element={<ReviewRatingPage />} />
      <Route path="/FeedbackPage" element={<FeedbackPage />} />
      <Route path="/order-history" element={<Protected><OrderHistory /></Protected>} />
      <Route path="/my-reviews" element={<Protected><UserReviews /></Protected>} />
    
      <Route path="/bike-maintenance" element={<Protected><BikeMaintenanceTracker /></Protected>} />


      {/* Admin Routes */}
      <Route path="/admin" element={
        <AdminProtected>
          <AdminLayout />
        </AdminProtected>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>

      <Route
        path="/payment"
        element={
          <Protected>
            <PaymentPage />
          </Protected>
        }
      />
      <Route path="*" element={<Homepage />} />
    </Routes >
  );
};

export default AllRoutes;
