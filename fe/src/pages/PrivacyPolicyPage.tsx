import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BackToTop, HighlightBox, SectionHeader } from '@/components/common';

const PrivacyPolicyPage: React.FC = () => {
  const { t } = useTranslation();

  // Icons for each section
  const sectionIcons = {
    informationWeCollect: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    howWeUse: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    sharingInfo: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
      </svg>
    ),
    dataSecurity: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    yourRights: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    cookies: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
      </svg>
    ),
    childrenPrivacy: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
      </svg>
    ),
    changes: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
    contact: (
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
        <h1 className="text-5xl font-bold text-neutral-900 dark:text-white mb-6">
          {t('privacyPolicy.title')}
        </h1>
        <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto mb-4">
          {t('privacyPolicy.lastUpdated')}
        </p>
        <div className="inline-flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Thời gian đọc: ~ 12 phút</span>
        </div>
      </div>

      {/* Introduction */}
      <div className="max-w-4xl mx-auto mb-12">
        <HighlightBox variant="info" title="Cam kết bảo vệ quyền riêng tư của bạn">
          <p className="text-base leading-relaxed">
            {t('privacyPolicy.introduction')}
          </p>
        </HighlightBox>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto bg-white dark:bg-neutral-800 rounded-2xl shadow-lg border border-neutral-200 dark:border-neutral-700 overflow-hidden mb-12">
        <div className="p-8 space-y-12">

          {/* 1. Information We Collect */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.informationWeCollect.title')}
              icon={sectionIcons.informationWeCollect}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('privacyPolicy.informationWeCollect.description')}
              </p>
              
              <HighlightBox variant="info" title="Loại thông tin chúng tôi thu thập">
                <div className="space-y-3 text-sm">
                  <div>
                    <strong className="text-blue-800 dark:text-blue-300">{t('privacyPolicy.informationWeCollect.personalInfo.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.informationWeCollect.personalInfo.description')}</p>
                  </div>
                  <div>
                    <strong className="text-blue-800 dark:text-blue-300">{t('privacyPolicy.informationWeCollect.transactionInfo.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.informationWeCollect.transactionInfo.description')}</p>
                  </div>
                  <div>
                    <strong className="text-blue-800 dark:text-blue-300">{t('privacyPolicy.informationWeCollect.logData.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.informationWeCollect.logData.description')}</p>
                  </div>
                  <div>
                    <strong className="text-blue-800 dark:text-blue-300">{t('privacyPolicy.informationWeCollect.cookies.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.informationWeCollect.cookies.description')}</p>
                  </div>
                </div>
              </HighlightBox>
            </div>
          </section>

          {/* 2. How We Use Information */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.howWeUse.title')}
              icon={sectionIcons.howWeUse}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('privacyPolicy.howWeUse.description')}
              </p>
              
              <HighlightBox variant="success" title="Mục đích sử dụng thông tin">
                <ul className="list-disc list-inside space-y-2 text-sm">
                  {t('privacyPolicy.howWeUse.items', { returnObjects: true }).map((item: string, index: number) => (
                    <li key={index} className="text-green-700 dark:text-green-200">{item}</li>
                  ))}
                </ul>
              </HighlightBox>
            </div>
          </section>

          {/* 3. Information Sharing */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.sharingInfo.title')}
              icon={sectionIcons.sharingInfo}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('privacyPolicy.sharingInfo.description')}
              </p>
              
              <HighlightBox variant="warning" title="Khi nào chúng tôi chia sẻ thông tin">
                <div className="space-y-3 text-sm">
                  <div>
                    <strong className="text-yellow-800 dark:text-yellow-300">{t('privacyPolicy.sharingInfo.serviceProviders.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.sharingInfo.serviceProviders.description')}</p>
                  </div>
                  <div>
                    <strong className="text-yellow-800 dark:text-yellow-300">{t('privacyPolicy.sharingInfo.businessTransfers.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.sharingInfo.businessTransfers.description')}</p>
                  </div>
                  <div>
                    <strong className="text-yellow-800 dark:text-yellow-300">{t('privacyPolicy.sharingInfo.legalRequirements.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.sharingInfo.legalRequirements.description')}</p>
                  </div>
                  <div>
                    <strong className="text-yellow-800 dark:text-yellow-300">{t('privacyPolicy.sharingInfo.withConsent.title')}</strong>
                    <p className="mt-1">{t('privacyPolicy.sharingInfo.withConsent.description')}</p>
                  </div>
                </div>
              </HighlightBox>
            </div>
          </section>

          {/* 4. Data Security */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.dataSecurity.title')}
              icon={sectionIcons.dataSecurity}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="success" title="Cam kết bảo mật">
                <p className="text-sm leading-relaxed">
                  {t('privacyPolicy.dataSecurity.description')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 5. Your Rights */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.yourRights.title')}
              icon={sectionIcons.yourRights}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('privacyPolicy.yourRights.description')}
              </p>
              
              <HighlightBox variant="info" title="Quyền của bạn">
                <ul className="list-disc list-inside space-y-2 text-sm">
                  {t('privacyPolicy.yourRights.items', { returnObjects: true }).map((item: string, index: number) => (
                    <li key={index} className="text-blue-700 dark:text-blue-200">{item}</li>
                  ))}
                </ul>
                <p className="mt-4 text-sm">
                  {t('privacyPolicy.yourRights.exerciseRights')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 6. Cookies */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.cookies.title')}
              icon={sectionIcons.cookies}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {t('privacyPolicy.cookies.description')}
              </p>
            </div>
          </section>

          {/* 7. Children's Privacy */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.childrenPrivacy.title')}
              icon={sectionIcons.childrenPrivacy}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="warning" title="Chính sách về trẻ em">
                <p className="text-sm leading-relaxed">
                  {t('privacyPolicy.childrenPrivacy.description')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 8. Changes to Privacy Policy */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.changes.title')}
              icon={sectionIcons.changes}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="warning" title="Thông báo về thay đổi">
                <p className="text-sm leading-relaxed">
                  {t('privacyPolicy.changes.description')}
                </p>
              </HighlightBox>
            </div>
          </section>

          {/* 9. Contact Information */}
          <section>
            <SectionHeader
              title={t('privacyPolicy.contact.title')}
              icon={sectionIcons.contact}
            />
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <HighlightBox variant="success" title="Thông tin liên hệ">
                <div className="text-sm space-y-2">
                  <p>{t('privacyPolicy.contact.description')}</p>
                  <div className="space-y-1">
                    <p><strong>Email:</strong> {t('privacyPolicy.contact.email')}</p>
                    <p><strong>Điện thoại:</strong> {t('privacyPolicy.contact.phone')}</p>
                    <p><strong>Địa chỉ:</strong> {t('privacyPolicy.contact.address')}</p>
                  </div>
                </div>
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
            Có câu hỏi về quyền riêng tư?
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6 max-w-2xl mx-auto">
            {t('privacyPolicy.footer.description')}
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            {t('privacyPolicy.footer.contactButton')}
          </Link>
        </div>
      </div>

      {/* Back to Top Button */}
      <BackToTop />
    </div>
  );
};

export default PrivacyPolicyPage;
