import { useTranslation } from 'react-i18next';

interface ServiceItem {
  icon: JSX.Element;
  title: string;
  subtitle: string;
}

const ServiceBanner: React.FC = () => {
  const { t } = useTranslation();

  const services: ServiceItem[] = [
    {
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M8 18V6a2 2 0 012-2h4a2 2 0 012 2v12l-4-2-4 2z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 7h18m-2 4H5"
          />
        </svg>
      ),
      title: t('serviceBanner.shipping.title'),
      subtitle: t('serviceBanner.shipping.subtitle'),
    },
    {
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      title: t('serviceBanner.quality.title'),
      subtitle: t('serviceBanner.quality.subtitle'),
    },
    {
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="2" y="5" width="20" height="14" rx="2" strokeWidth={1.5} />
          <line x1="2" y1="10" x2="22" y2="10" strokeWidth={1.5} />
        </svg>
      ),
      title: t('serviceBanner.payment.title'),
      subtitle: t('serviceBanner.payment.subtitle'),
    },
    {
      icon: (
        <svg
          className="w-12 h-12"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
          />
        </svg>
      ),
      title: t('serviceBanner.exchange.title'),
      subtitle: t('serviceBanner.exchange.subtitle'),
    },
  ];

  return (
    <div className="bg-white dark:bg-neutral-800 py-12 relative overflow-hidden border-y border-neutral-200 dark:border-neutral-700">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 dark:opacity-10">
        <div className="w-full h-full bg-primary-500/10 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_70%)]"></div>
      </div>
      
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/10 dark:bg-primary-400/10 rounded-full -translate-y-8 translate-x-8"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-500/10 dark:bg-primary-400/10 rounded-full translate-y-4 -translate-x-4"></div>

      <div className="container mx-auto px-4 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="flex items-center space-x-4 p-4 rounded-xl bg-gradient-to-br from-primary-50/50 to-secondary-50/30 dark:from-primary-900/20 dark:to-secondary-900/10 backdrop-blur-sm hover:from-primary-100/80 hover:to-secondary-100/50 dark:hover:from-primary-900/30 dark:hover:to-secondary-900/20 transition-all duration-300 group border border-primary-200/50 dark:border-primary-700/50 shadow-sm hover:shadow-md"
            >
              {/* Icon Container */}
              <div className="flex-shrink-0 p-3 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-800 dark:to-primary-700 rounded-xl group-hover:from-primary-200 group-hover:to-primary-100 dark:group-hover:from-primary-700 dark:group-hover:to-primary-600 transition-all duration-300 group-hover:scale-110 shadow-sm">
                <div className="relative">
                  <div className="text-primary-600 dark:text-primary-400 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors duration-300">
                    {service.icon}
                  </div>
                  {/* Icon Glow Effect */}
                  <div className="absolute inset-0 bg-primary-400/20 rounded-lg blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h3 className="text-neutral-800 dark:text-neutral-200 font-bold text-base lg:text-lg leading-tight mb-1 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors duration-300">
                  {service.title}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-tight opacity-90 group-hover:opacity-100 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-all duration-300">
                  {service.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServiceBanner;