import HomePage from "@/pages/homePage.vue";

// The home page is the usual landing page, so it ships in the main bundle;
// every other page is its own chunk, loaded when its route is first visited.
export const routes = [

    {
        path: "/",
        name: "home",
        component: HomePage,
    },

    {
        path: "/products",
        name: "products",
        component: () => import("@/pages/productsPage.vue"),
        meta: { title: "Products" },
    },

    {
        path: "/products/:id",
        name: "product-details",
        component: () => import("@/pages/productDetailsPage.vue"),
        meta: { title: "Product" },
    },

    {
        path: "/cart",
        name: "cart",
        component: () => import("@/pages/cartPage.vue"),
        meta: { title: "Cart" },
    },

    {
        path: "/checkout",
        name: "checkout",
        component: () => import("@/pages/checkoutPage.vue"),
        meta: { title: "Checkout", requiresAuth: true },
    },

    {
        path: "/orderSuccess/:id(\\d+)",
        name: "orderSuccess",
        component: () => import("@/pages/orderSuccess.vue"),
        meta: { title: "Order Confirmed", requiresAuth: true },
    },

    {
        path: "/orders",
        name: "orders",
        component: () => import("@/pages/ordersPage.vue"),
        meta: { title: "Orders", requiresAuth: true },
    },

    {
        path: "/orders/:id(\\d+)",
        name: "order-details",
        component: () => import("@/pages/orderDetailsPage.vue"),
        meta: { title: "Order", requiresAuth: true },
    },

    // Printable receipt built from the saved order snapshot.
    {
        path: "/orders/:id(\\d+)/receipt",
        name: "order-receipt",
        component: () => import("@/pages/orderReceiptPage.vue"),
        meta: { title: "Receipt", requiresAuth: true },
    },

    {
        path: "/orders/:id(\\d+)/track",
        name: "order-tracking",
        component: () => import("@/pages/orderTrackingPage.vue"),
        meta: { title: "Track Order", requiresAuth: true },
    },

    {
        path: "/account",
        name: "account",
        component: () => import("@/pages/accountPage.vue"),
        meta: { title: "Account Settings", requiresAuth: true },
    },

    {
        path: "/wishlist",
        name: "wishlist",
        component: () => import("@/pages/wishlistPage.vue"),
        meta: { title: "Wishlist", requiresAuth: true },
    },

    {
        path: "/notifications",
        name: "notifications",
        component: () => import("@/pages/notificationsPage.vue"),
        meta: { title: "Notifications", requiresAuth: true },
    },

    // Customer service information pages (linked from the footer).
    {
        path: "/shipping",
        name: "shipping",
        component: () => import("@/pages/shippingPolicyPage.vue"),
        meta: { title: "Shipping Policy" },
    },

    {
        path: "/cancellation-refund",
        name: "cancellation-refund",
        component: () => import("@/pages/cancellationRefundPolicyPage.vue"),
        meta: { title: "Cancellation & Refund Policy" },
    },

    {
        path: "/about",
        name: "about",
        component: () => import("@/pages/aboutPage.vue"),
        meta: { title: "About Us" },
    },

    {
        path: "/contact",
        name: "contact",
        component: () => import("@/pages/contactPage.vue"),
        meta: { title: "Contact Us" },
    },

    {
        path: "/privacy",
        name: "privacy",
        component: () => import("@/pages/privacyPolicyPage.vue"),
        meta: { title: "Privacy Policy" },
    },

    {
        path: "/terms",
        name: "terms",
        component: () => import("@/pages/termsPage.vue"),
        meta: { title: "Terms & Conditions" },
    },

    {
        path: "/login",
        name: "login",
        component: () => import("@/pages/signInPage.vue"),
        meta: { title: "Sign In", guestOnly: true },
    },

    {
        path: "/register",
        name: "register",
        component: () => import("@/pages/signUpPage.vue"),
        meta: { title: "Create Account", guestOnly: true },
    },

    {
        path: "/forgot-password",
        name: "forgot-password",
        component: () => import("@/pages/forgotPasswordPage.vue"),
        meta: { title: "Forgot Password" },
    },

    {
        path: "/reset-password",
        name: "reset-password",
        component: () => import("@/pages/resetPasswordPage.vue"),
        meta: { title: "Reset Password" },
    },

    {
        path: "/verify-email",
        name: "verify-email",
        component: () => import("@/pages/verifyEmailPage.vue"),
        meta: { title: "Verify Email" },
    },

    // Admin area. The guard (meta.requiresAdmin) only decides what to show;
    // the server re-checks the ADMIN role on every /api/admin request.
    {
        path: "/admin",
        component: () => import("@/components/admin/layout/adminLayout.vue"),
        meta: { requiresAuth: true, requiresAdmin: true },
        children: [
            {
                path: "",
                name: "admin",
                redirect: { name: "admin-products" },
            },
            {
                path: "products",
                name: "admin-products",
                component: () => import("@/pages/admin/adminProductsPage.vue"),
                meta: { title: "Products · Admin" },
            },
            {
                path: "products/new",
                name: "admin-product-new",
                component: () => import("@/pages/admin/adminProductCreatePage.vue"),
                meta: { title: "New Product · Admin" },
            },
            {
                path: "products/:id(\\d+)/edit",
                name: "admin-product-edit",
                component: () => import("@/pages/admin/adminProductEditPage.vue"),
                meta: { title: "Edit Product · Admin" },
            },
            {
                path: "categories",
                name: "admin-categories",
                component: () => import("@/pages/admin/adminCategoriesPage.vue"),
                meta: { title: "Categories · Admin" },
            },
            {
                path: "orders",
                name: "admin-orders",
                component: () => import("@/pages/admin/adminOrdersPage.vue"),
                meta: { title: "Orders · Admin" },
            },
            {
                path: "orders/:id(\\d+)",
                name: "admin-order-detail",
                component: () => import("@/pages/admin/adminOrderDetailPage.vue"),
                meta: { title: "Order · Admin" },
            },
            {
                path: "coupons",
                name: "admin-coupons",
                component: () => import("@/pages/admin/adminCouponsPage.vue"),
                meta: { title: "Coupons · Admin" },
            },
            {
                path: "users",
                name: "admin-users",
                component: () => import("@/pages/admin/adminUsersPage.vue"),
                meta: { title: "Customers · Admin" },
            },
        ],
    },

    {
        path: "/forbidden",
        name: "forbidden",
        component: () => import("@/pages/forbiddenPage.vue"),
        meta: { title: "Access Denied" },
    },

    {
        path: "/:pathMatch(.*)*",
        name: "not-found",
        component: () => import("@/pages/notFoundPage.vue"),
        meta: { title: "Page Not Found" },
    },

];