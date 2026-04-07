import { createRouter, createWebHistory } from 'vue-router'

import HomePage from '../pages/HomePage.vue'
import CatalogPage from '../pages/CatalogPage.vue'
import ProductDetailPage from '../pages/ProductDetailPage.vue'
import CartPage from '../pages/CartPage.vue'
import LoginPage from '../pages/LoginPage.vue'
import CheckoutPage from '../pages/CheckoutPage.vue'
import OrderConfirmationPage from '../pages/OrderConfirmationPage.vue'
import OrdersPage from '../pages/OrdersPage.vue'
import AdminDashboardPage from '../pages/AdminDashboardPage.vue'

const adminEmails = new Set(
    (import.meta.env.VITE_ADMIN_EMAILS ?? '')
        .split(',')
        .map((value: string) => value.trim().toLowerCase())
        .filter(Boolean),
)

const isAdminToken = (token: string) => {
    try {
        const payloadPart = token.split('.')[1]
        if (!payloadPart) {
            return false
        }

        const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/')
        const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
        const payload = JSON.parse(atob(padded)) as { email?: string }
        const email = payload.email?.toLowerCase()

        if (!email || adminEmails.size === 0) {
            return false
        }

        return adminEmails.has(email)
    } catch {
        return false
    }
}

const router = createRouter({
    history: createWebHistory(),
    routes: [
        { path: '/', name: 'home', component: HomePage },
        { path: '/catalog', name: 'catalog', component: CatalogPage },
        { path: '/catalog/:slug', name: 'product-detail', component: ProductDetailPage },
        { path: '/cart', name: 'cart', component: CartPage, meta: { requiresAuth: true } },
        { path: '/checkout', name: 'checkout', component: CheckoutPage, meta: { requiresAuth: true } },
        { path: '/orders', name: 'orders', component: OrdersPage, meta: { requiresAuth: true } },
        { path: '/orders/:orderId', name: 'order-confirmation', component: OrderConfirmationPage, meta: { requiresAuth: true } },
        { path: '/admin', name: 'admin-dashboard', component: AdminDashboardPage, meta: { requiresAuth: true, requiresAdmin: true } },
        { path: '/login', name: 'login', component: LoginPage }
    ]
})

router.beforeEach((to) => {
    if (!to.meta.requiresAuth) {
        return true;
    }

    const token = localStorage.getItem('accessToken');
    if (token) {
        if (to.meta.requiresAdmin && !isAdminToken(token)) {
            return { name: 'catalog' }
        }

        return true
    }

    return {
        name: 'login',
        query: {
            redirect: to.fullPath,
        },
    };
})

export default router
