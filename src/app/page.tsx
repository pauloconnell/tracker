import CompanySwitcher from '@/components/CompanySwitcher/CompanySwitcher';
import DashboardLink from '@/components/Buttons/DashboardLink';
import { getUserCompanies } from '@/lib/db/companyContext';
import '@/models/Company';
import type { ICompany } from '@/types/ICompany';
import { auth0 } from '@/lib/auth0';

export const dynamic = 'force-dynamic';

export default async function Home() {
   const session = await auth0.getSession();

   const isLoggedIn = !!session?.user;
   let href =  '/auth/login?screen_hint=signup';
   let companies: (ICompany & { role: string })[] = [];
   let activeCompanyId = '';

   if (isLoggedIn && session?.user) {
      try {
         console.log('FETCHING COMPANIES FOR USER ID:', session.user.sub);
         companies = await getUserCompanies(session.user.sub);
         if (companies.length > 0) {
            const firstCompanyId = companies[0]._id;
            href = `/protectedPages/${firstCompanyId}/dashboard`;
         } else {
            href = '/setup-company';
         }
      } catch (error) {
         console.error('Failed to fetch companies:', error);
      }
   }

   return (
      <div className="min-h-screen bg-white">
      

         {/* Hero Section */}
         <section className="bg-gradient-to-br from-primary-900 via-primary-950 to-secondary-950 py-20 sm:py-32">
            <div className="page-container">
               <div className="text-center mb-12 sm:mb-16">
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight mb-6">
                     Track Your Vehicle Maintenance
                     <span className="block text-primary-400 mt-2">
                        Never Miss a Service Again
                     </span>
                  </h1>

                  <p className="text-lg sm:text-xl text-secondary-300 max-w-3xl mx-auto mb-8 leading-relaxed">
                     mainTracker helps you keep track of your maintenance history, stay ahead of repairs to  plan maintenance, and keep your fleet running smoothly. Smart reminders, complete service history, and an intuitive dashboard built for fleet managers.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                     {isLoggedIn
                        ? <DashboardLink fallbackCompanyId={companies[0]?._id ?? ''} />
                        : <a href='/auth/login?screen_hint=signup' className="btn-cta">Get Started Free</a>
                     }
                     {isLoggedIn && (companies.length > 1) && (
                        <div className="w-full sm:w-auto">
                           <CompanySwitcher
                              companies={companies}
                           />
                        </div>
                     )}
                     {isLoggedIn && (
                        <a href="/setup-company" className="btn-cta">
                           Create New Fleet
                        </a>
                     )}
                  </div>
               </div>

               {/* Hero Image */}
               <div className="mt-12 sm:mt-16 rounded-2xl overflow-hidden shadow-2xl">
                  <img
                     src="/images/CarAndBoat.png"
                     alt="Fleet Management"
                     className="w-full h-auto object-cover"
                  />
               </div>
            </div>
         </section>

         {/* Features Section */}
         <section className="py-20 sm:py-32 bg-secondary-50">
            <div className="page-container">
               <div className="text-center mb-16">
                  <h2 className="text-3xl sm:text-4xl font-bold text-secondary-900 mb-4">
                     Why Choose mainTracker?
                  </h2>
                  <p className="text-lg text-secondary-600">
                     Everything you need to manage your fleet efficiently
                  </p>
               </div>

               <div className="grid md:grid-cols-3 gap-8">
                  {/* Feature 1 */}
                  <div className="feature-card">
                     <div className="feature-icon">
                        <span className="text-2xl">🔔</span>
                     </div>
                     <h3 className="text-xl font-bold text-secondary-900 mb-3">Smart Reminders</h3>
                     <p className="text-secondary-600">
                        Automatic notifications for oil changes, tire rotations, inspections, and routine maintenance.
                     </p>
                  </div>

                  {/* Feature 2 */}
                  <div className="feature-card">
                     <div className="feature-icon">
                        <span className="text-2xl">📋</span>
                     </div>
                     <h3 className="text-xl font-bold text-secondary-900 mb-3">Complete Service History</h3>
                     <p className="text-secondary-600">
                        Keep a searchable log of every repair, upgrade, and maintenance event for your entire fleet.
                     </p>
                  </div>

                  {/* Feature 3 */}
                  <div className="feature-card">
                     <div className="feature-icon">
                        <span className="text-2xl">🚗</span>
                     </div>
                     <h3 className="text-xl font-bold text-secondary-900 mb-3">Multi-Vehicle Support</h3>
                     <p className="text-secondary-600">
                        Manage all your vehicles in one place — cars, trucks, motorcycles, and equipment.
                     </p>
                  </div>
               </div>
            </div>
         </section>

         {/* Image Gallery Section */}
         <section className="py-20 sm:py-32 bg-white">
            <div className="page-container">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                     <img
                        src="/images/Enduro.png"
                        alt="Motorcycle Maintenance"
                        className="w-full h-auto object-cover"
                     />
                  </div>
                  <div className="rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
                     <img
                        src="/images/Sled.png"
                        alt="Equipment Management"
                        className="w-full h-auto object-cover"
                     />
                  </div>
               </div>
            </div>
         </section>

         {/* CTA Section */}
         <section className="bg-gradient-to-r from-primary-600 to-primary-700 py-20 sm:py-32">
            <div className="page-container text-center">
               <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                  Ready to streamline your maintenance?
               </h2>
               <p className="text-lg text-primary-100 mb-8">
                  Join sucessful fleet managers who trust mainTracker to keep their vehicles in top condition.
               </p>
               {isLoggedIn
                  ? <DashboardLink fallbackCompanyId={companies[0]?._id ?? ''} />
                  : <a href={href} className="btn-cta">Start Your Free Account</a>
               }
            </div>
         </section>

         {/* Footer */}
         <footer className="bg-secondary-900 text-secondary-300 py-12">
            <div className="page-container">
               <div className="flex flex-col sm:flex-row items-center justify-between">
                  <div className="mb-6 sm:mb-0">
                     <span className="text-2xl font-bold text-white">mainTracker</span>
                     <p className="text-sm mt-2 text-secondary-400">Fleet maintenance made simple</p>
                  </div>
                  <div className="text-sm text-secondary-400">
                     © 2025 mainTracker. All rights reserved.
                  </div>
               </div>
            </div>
         </footer>
      </div>
   );
}
