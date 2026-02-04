import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BackToTop, HighlightBox } from '@/components/common';

const AboutPage: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <div className="overflow-hidden">
      {/* Hero section */}
      <div className="relative py-24">
        {/* Background image */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/images/image.jpg"
            alt="Badminton shop background"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/30 via-black/20 to-black/30"></div>
        </div>
        
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-4xl mx-auto">
            
            <h1 className="text-6xl font-bold text-neutral-900 dark:text-white mb-6 leading-tight">
              {t('about.hero.title')}
            </h1>
            <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto mb-8 leading-relaxed">
              {t('about.hero.subtitle')}
            </p>
            
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4">

        {/* Our story section */}
        <div className="py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1">
              <h2 className="text-4xl font-bold text-neutral-900 dark:text-white mb-6 leading-tight">
                {t('about.story.title')}
              </h2>
              <div className="space-y-4 text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed">
                <p>{t('about.story.paragraph1')}</p>
                <p>{t('about.story.paragraph2')}</p>
                <p>{t('about.story.paragraph3')}</p>
              </div>
              
              {/* Achievement badges */}
              <div className="flex flex-wrap gap-4 mt-8">
                <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 px-3 py-2 rounded-lg text-sm font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Chất lượng đảm bảo
                </div>
                <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-3 py-2 rounded-lg text-sm font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Giao hàng nhanh chóng
                </div>
              </div>
            </div>
            
            <div className="order-1 lg:order-2 relative">
              {/* Decorative background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-blue-100 dark:from-primary-900/20 dark:to-blue-900/20 rounded-2xl transform rotate-3"></div>
              
              <div className="relative bg-white dark:bg-neutral-800 rounded-2xl p-2 shadow-2xl">
                <img
                  src="https://caulongonline.com/uploads/images/64464166_445546022908786_1302120993363329024_n.jpg"
                  alt={t('about.story.imageAlt')}
                  className="w-full h-96 object-cover rounded-xl"
                />
              </div>
              
              {/* Floating stats card */}
              <div className="absolute -bottom-6 -left-6 bg-white dark:bg-neutral-800 rounded-xl p-4 shadow-xl border border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-neutral-900 dark:text-white">95%</div>
                    <div className="text-sm text-neutral-600 dark:text-neutral-400">Khách hàng hài lòng</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Values section */}
        <div className="py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              {t('about.values.title')}
            </h2>
            <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
              Những giá trị định hướng mọi hoạt động của chúng tôi
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                titleKey: 'about.values.quality.title',
                descriptionKey: 'about.values.quality.description',
                color: 'primary',
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
              },
              {
                titleKey: 'about.values.customerFirst.title',
                descriptionKey: 'about.values.customerFirst.description',
                color: 'blue',
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ),
              },
              {
                titleKey: 'about.values.innovation.title',
                descriptionKey: 'about.values.innovation.description',
                color: 'green',
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                ),
              },
            ].map((value, index) => {
              const colorClasses = {
                primary: 'from-primary-500 to-primary-600 text-primary-600',
                blue: 'from-blue-500 to-blue-600 text-blue-600', 
                green: 'from-green-500 to-green-600 text-green-600'
              }[value.color];

              return (
                <div key={index} className="group">
                  <div className="relative bg-white dark:bg-neutral-800 rounded-2xl p-8 shadow-lg border border-neutral-200 dark:border-neutral-700 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                    {/* Gradient background */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-300`}></div>
                    
                    <div className="relative">
                      {/* Icon container */}
                      <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br ${colorClasses} text-white rounded-xl mb-6 shadow-lg`}>
                        {value.icon}
                      </div>
                      
                      <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-4">
                        {t(value.titleKey)}
                      </h3>
                      <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {t(value.descriptionKey)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team section */}
        <div className="py-20">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-neutral-900 dark:text-white mb-4">
              {t('about.team.title')}
            </h2>
            <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto">
              Những con người tài năng đằng sau thành công của BadmintonShop
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
                {
                name: 'Nguyễn Hoàng Kha',
                roleKey: 'about.team.roles.founderCeo',
                image: '/images/team/kha.jpg',
                facebook: 'https://www.facebook.com/NguyenHoangKha1910',
                github: 'https://github.com/nguyenhoangkha03',
              },
              {
                name: 'Lê Minh Khang',
                roleKey: 'about.team.roles.cto',
                image: '/images/team/khang.jpg',
                facebook: 'https://www.facebook.com/le.minh.khang.71333/',
                github: 'https://github.com/LeeMinhKangg',
              },
              {
                name: 'Hồ Văn Tới',
                roleKey: 'about.team.roles.headOfProduct',
                image: '/images/team/toi.jpg',
                facebook: 'https://www.facebook.com/loli.be.1',
                github: 'https://github.com/toikun',
              },
              {
                name: 'Nguyễn Anh Long',
                roleKey: 'about.team.roles.customerExperience',
                image: '/images/team/long.jpg',
                facebook: 'https://www.facebook.com/profile.php?id=100025164849493',
                github: null,
              },
            ].map((member, index) => (
              <div key={index} className="group text-center">
                <div className="relative mb-6">
                  {/* Decorative ring */}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-blue-500 rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-lg"></div>
                  
                  <div className="relative w-48 h-48 mx-auto rounded-full overflow-hidden bg-white dark:bg-neutral-800 p-2">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover rounded-full transform group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  
                  {/* Status indicator */}
                  <div className="absolute bottom-4 right-12 w-6 h-6 bg-green-500 border-4 border-white dark:border-neutral-800 rounded-full"></div>
                </div>
                
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
                  {member.name}
                </h3>
                <p className="text-primary-600 dark:text-primary-400 font-medium mb-4">
                  {t(member.roleKey)}
                </p>
                
                {/* Social links */}
                <div className="flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {member.facebook && (
                    <a href={member.facebook} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-neutral-100 dark:bg-neutral-700 hover:bg-blue-100 dark:hover:bg-blue-900/20 rounded-full flex items-center justify-center transition-colors">
                      <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd"/>
                      </svg>
                    </a>
                  )}
                  {member.github && (
                    <a href={member.github} target="_blank" rel="noopener noreferrer" className="w-8 h-8 bg-neutral-100 dark:bg-neutral-700 hover:bg-gray-100 dark:hover:bg-gray-900/20 rounded-full flex items-center justify-center transition-colors">
                      <svg className="w-4 h-4 text-neutral-600 dark:text-neutral-400 hover:text-gray-800 dark:hover:text-gray-200" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA section */}
        <div className="py-20">
          <div className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-blue-600 rounded-3xl p-12 text-center text-white overflow-hidden">
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
            </div>
            
            <div className="relative max-w-4xl mx-auto">
              <h2 className="text-4xl font-bold mb-4">
                {t('about.cta.title')}
              </h2>
              <p className="text-xl text-primary-100 mb-10 max-w-2xl mx-auto">
                {t('about.cta.description')}
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold py-4 px-8 rounded-xl hover:bg-primary-50 transition-all duration-200 transform hover:scale-105 shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  {t('about.cta.browseProducts')}
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 bg-transparent border-2 border-white text-white font-semibold py-4 px-8 rounded-xl hover:bg-white hover:text-primary-700 transition-all duration-200 transform hover:scale-105"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  {t('about.cta.contactUs')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <BackToTop />
    </div>
  );
};

export default AboutPage;
