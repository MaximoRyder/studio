import {notFound} from 'next/navigation';
 
// Can be imported from a shared config
const locales = ['en', 'es', 'pt'];
 
export default async function getMessages(locale: string) {
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as any)) notFound();
 
  return (await import(`./messages/${locale}.json`)).default
}
