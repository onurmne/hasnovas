/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ToastNotification } from './components/ToastNotification';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { PackagesPage } from './pages/PackagesPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { StatusPage } from './pages/StatusPage';
import { FaqPage } from './pages/FaqPage';
import { HelpPage } from './pages/HelpPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { DashboardOverviewPage } from './pages/dashboard/DashboardOverviewPage';
import { DashboardContractsPage } from './pages/dashboard/DashboardContractsPage';
import { DashboardMiningPage } from './pages/dashboard/DashboardMiningPage';
import { DashboardEarningsPage } from './pages/dashboard/DashboardEarningsPage';
import { DashboardDepositPage } from './pages/dashboard/DashboardDepositPage';
import { DashboardWithdrawPage } from './pages/dashboard/DashboardWithdrawPage';
import { DashboardTransactionsPage } from './pages/dashboard/DashboardTransactionsPage';
import { DashboardReferralsPage } from './pages/dashboard/DashboardReferralsPage';
import { DashboardProfilePage } from './pages/dashboard/DashboardProfilePage';
import { DashboardSecurityPage } from './pages/dashboard/DashboardSecurityPage';
import { AdminConsolePage } from './pages/admin/AdminConsolePage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
          <Route path="/how-it-works" element={<PublicLayout><HowItWorksPage /></PublicLayout>} />
          <Route path="/packages" element={<PublicLayout><PackagesPage /></PublicLayout>} />
          <Route path="/statistics" element={<PublicLayout><StatisticsPage /></PublicLayout>} />
          <Route path="/payments" element={<PublicLayout><PaymentsPage /></PublicLayout>} />
          <Route path="/status" element={<PublicLayout><StatusPage /></PublicLayout>} />
          <Route path="/faq" element={<PublicLayout><FaqPage /></PublicLayout>} />
          <Route path="/help" element={<PublicLayout><HelpPage /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><ContactPage /></PublicLayout>} />

          {/* Auth Routes */}
          <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
          <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
          <Route path="/forgot-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />
          <Route path="/verify-email" element={<PublicLayout><VerifyEmailPage /></PublicLayout>} />
          <Route path="/reset-password" element={<PublicLayout><ResetPasswordPage /></PublicLayout>} />

          {/* Legal Routes */}
          <Route path="/terms" element={<PublicLayout><LegalPage docType="terms" /></PublicLayout>} />
          <Route path="/privacy" element={<PublicLayout><LegalPage docType="privacy" /></PublicLayout>} />
          <Route path="/risk-disclosure" element={<PublicLayout><LegalPage docType="risk" /></PublicLayout>} />
          <Route path="/cookies" element={<PublicLayout><LegalPage docType="cookies" /></PublicLayout>} />
          <Route path="/refund-policy" element={<PublicLayout><LegalPage docType="refund" /></PublicLayout>} />

          {/* User Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardOverviewPage />} />
            <Route path="contracts" element={<DashboardContractsPage />} />
            <Route path="mining" element={<DashboardMiningPage />} />
            <Route path="earnings" element={<DashboardEarningsPage />} />
            <Route path="deposit" element={<DashboardDepositPage />} />
            <Route path="withdraw" element={<DashboardWithdrawPage />} />
            <Route path="transactions" element={<DashboardTransactionsPage />} />
            <Route path="referrals" element={<DashboardReferralsPage />} />
            <Route path="profile" element={<DashboardProfilePage />} />
            <Route path="security" element={<DashboardSecurityPage />} />
          </Route>

          {/* Admin Console */}
          <Route path="/admin" element={<AdminConsolePage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastNotification />
      </BrowserRouter>
    </AppProvider>
  );
}
