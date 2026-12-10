import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import InteractiveWidgets from '@/components/InteractiveWidgets';
import { getSiteContent, getAllServices } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Integrated Team Pest Control | United Arab Emirates | Professional Pest Control Services',
  description:
    'Licensed, insured, & bonded ITPC team provides efficient affordable pest control services for corporate and residential clients throughout the UAE.'
};

export default async function RootLayout({ children }) {
  const [content, services] = await Promise.all([
    getSiteContent(),
    getAllServices()
  ]);

  return (
    <html lang="en">
      <body>
        <Header company={content.company} header={content.global_header} />
        {children}
        <Footer
          company={content.company}
          header={content.global_header}
          footer={content.global_footer}
          footerServices={services}
        />
        <InteractiveWidgets />
      </body>
    </html>
  );
}
