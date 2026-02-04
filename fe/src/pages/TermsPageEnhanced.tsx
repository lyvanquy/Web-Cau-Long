import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BackToTop, HighlightBox, SectionHeader } from '@/components/common';

const TermsPageEnhanced: React.FC = () => {
  const { t } = useTranslation();

  // Icons for each section
  const sectionIcons = {
    definitions: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    license: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    userAccount: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    productsServices: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    ),
    accuracyInfo: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
    orderingPayment: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    shippingDelivery: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
    returnsRefunds: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    limitationLiability: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    ),
    indemnification: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    severability: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    ),
    termination: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
      </svg>
    ),
    governingLaw: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16l3-1m-3 1l-3-1" />
      </svg>
    ),
    changesToTerms: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
    contactInfo: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    )
  };

  return (
    <div className="container mx-auto px-4 py-16">
      {/* Hero section */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-2xl mb-6">
          <svg className="w-8 h-8 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h1 className="text-5xl font-bold text-neutral-900 dark:text-white mb-6">
          {t('terms.title')}
        </h1>
        <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto mb-4">
          {t('terms.lastUpdated')}
        </p>
        <div className="inline-flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Thời gian đọc: ~ 15 phút</span>
        </div>
      </div>

      {/* Introduction */}
      <div className="max-w-4xl mx-auto mb-12">
        <HighlightBox variant="info" title="Chào mừng đến với BadmintonShop">
          <p className="text-base leading-relaxed">
            {t('terms.introduction')}
          </p>
        </HighlightBox>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto bg-white dark:bg-neutral-800 rounded-2xl shadow-lg border border-neutral-200 dark:border-neutral-700 overflow-hidden mb-12">
        <div className="p-8 space-y-12">

          {/* 1. Definitions */}
          <section>
            <SectionHeader
              title={t('terms.definitions.title')}
              icon={sectionIcons.definitions}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.definitions.description')}
              </p>
            </div>
          </section>

          {/* 2. License */}
          <section>
            <SectionHeader
              title={t('terms.license.title')}
              icon={sectionIcons.license}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.license.description1')}
              </p>
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.license.description2')}
              </p>
              
              <HighlightBox variant="warning" title="Hạn chế sử dụng">
                <ul className="list-disc list-inside space-y-2 text-sm">
                  {t('terms.license.restrictions', { returnObjects: true }).map((item: string, index: number) => (
                    <li key={index} className="text-yellow-700 dark:text-yellow-200">{item}</li>
                  ))}
                </ul>
              </HighlightBox>
            </div>
          </section>

          {/* 3. User Account */}
          <section>
            <SectionHeader
              title={t('terms.userAccount.title')}
              icon={sectionIcons.userAccount}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.userAccount.description')}
              </p>
            </div>
          </section>

          {/* 4. Products and Services */}
          <section>
            <SectionHeader
              title={t('terms.productsServices.title')}
              icon={sectionIcons.productsServices}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.productsServices.description1')}
              </p>
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.productsServices.description2')}
              </p>
            </div>
          </section>

          {/* 5. Accuracy of Information */}
          <section>
            <SectionHeader
              title={t('terms.accuracyInfo.title')}
              icon={sectionIcons.accuracyInfo}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.accuracyInfo.description')}
              </p>
            </div>
          </section>

          {/* 6. Ordering and Payment */}
          <section>
            <SectionHeader
              title={t('terms.orderingPayment.title')}
              icon={sectionIcons.orderingPayment}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.orderingPayment.description1')}
              </p>
              
              <HighlightBox variant="info" title="Yêu cầu về đặt hàng">
                <p className="text-sm">
                  {t('terms.orderingPayment.description2')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 7. Shipping and Delivery */}
          <section>
            <SectionHeader
              title={t('terms.shippingDelivery.title')}
              icon={sectionIcons.shippingDelivery}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.shippingDelivery.description')}
              </p>
            </div>
          </section>

          {/* 8. Returns and Refunds */}
          <section>
            <SectionHeader
              title={t('terms.returnsRefunds.title')}
              icon={sectionIcons.returnsRefunds}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.returnsRefunds.description')}
              </p>
            </div>
          </section>

          {/* 9. Limitation of Liability */}
          <section>
            <SectionHeader
              title={t('terms.limitationLiability.title')}
              icon={sectionIcons.limitationLiability}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="danger" title="Giới hạn trách nhiệm quan trọng">
                <p className="text-sm leading-relaxed">
                  {t('terms.limitationLiability.description')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 10. Indemnification */}
          <section>
            <SectionHeader
              title={t('terms.indemnification.title')}
              icon={sectionIcons.indemnification}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.indemnification.description')}
              </p>
            </div>
          </section>

          {/* 11. Severability */}
          <section>
            <SectionHeader
              title={t('terms.severability.title')}
              icon={sectionIcons.severability}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.severability.description')}
              </p>
            </div>
          </section>

          {/* 12. Termination */}
          <section>
            <SectionHeader
              title={t('terms.termination.title')}
              icon={sectionIcons.termination}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.termination.description')}
              </p>
            </div>
          </section>

          {/* 13. Governing Law */}
          <section>
            <SectionHeader
              title={t('terms.governingLaw.title')}
              icon={sectionIcons.governingLaw}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('terms.governingLaw.description')}
              </p>
            </div>
          </section>

          {/* 14. Changes to Terms */}
          <section>
            <SectionHeader
              title={t('terms.changesToTerms.title')}
              icon={sectionIcons.changesToTerms}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="warning" title="Thông báo quan trọng về thay đổi">
                <p className="text-sm">
                  {t('terms.changesToTerms.description')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 15. Contact Information */}
          <section>
            <SectionHeader
              title={t('terms.contactInfo.title')}
              icon={sectionIcons.contactInfo}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="success" title="Liên hệ với chúng tôi">
                <p className="text-sm">
                  {t('terms.contactInfo.description')}
                </p>
              </HighlightBox>
            </div>
          </section>

        </div>
      </div>

      {/* Footer CTA */}
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-2xl p-8 text-center border border-primary-200 dark:border-primary-800">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl mb-4">
            <svg className="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mb-3">
            Có câu hỏi về điều khoản?
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6 max-w-2xl mx-auto">
            {t('terms.footer.description')}
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            {t('terms.footer.contactButton')}
          </Link>
        </div>
      </div>

      {/* Back to Top Button */}
      <BackToTop />
    </div>
  );
};

export default TermsPageEnhanced;