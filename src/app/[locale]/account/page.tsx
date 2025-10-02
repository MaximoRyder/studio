
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc, Timestamp } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useI18n } from '@/context/I18nContext';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Loader2, User, ShoppingBag } from 'lucide-react';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import PhoneNumberInput from '@/components/PhoneNumberInput';
import { DatePicker } from '@/components/DatePicker';
import { format } from 'date-fns';

// Helper for i18n in Zod messages
const getValidationMessages = (t: (key: string, values?: Record<string, string | number>) => string) => ({
  name: {
    min: t('Account.validation.name.min'),
    max: t('Account.validation.name.max'),
    regex: t('Account.validation.name.regex'),
  },
  address: {
    min: t('Account.validation.address.min'),
    max: t('Account.validation.address.max'),
  },
  postalCode: {
    min: t('Account.validation.postalCode.min'),
    max: t('Account.validation.postalCode.max'),
    regex: t('Account.validation.postalCode.regex'),
  },
  phone: {
    min: t('Account.validation.phone.min'),
    max: t('Account.validation.phone.max'),
    regex: t('Account.validation.phone.regex'),
  },
  birthDate: {
    required: t('Account.validation.birthDate.required'),
  },
});

const createProfileFormSchema = (t: (key: string, values?: Record<string, string | number>) => string) => {
    const messages = getValidationMessages(t);
    return z.object({
        firstName: z.string()
            .min(2, { message: messages.name.min })
            .max(50, { message: messages.name.max })
            .regex(/^[a-zA-Zà-üÀ-Ü' -]+$/, { message: messages.name.regex }),
        lastName: z.string()
            .min(2, { message: messages.name.min })
            .max(50, { message: messages.name.max })
            .regex(/^[a-zA-Zà-üÀ-Ü' -]+$/, { message: messages.name.regex }),
        address: z.string()
            .min(5, { message: messages.address.min })
            .max(100, { message: messages.address.max }),
        postalCode: z.string()
            .min(3, { message: messages.postalCode.min })
            .max(10, { message: messages.postalCode.max })
            .regex(/^[a-zA-Z0-9- ]+$/, { message: messages.postalCode.regex }),
        phone: z.string()
            .min(8, { message: messages.phone.min })
            .max(20, { message: messages.phone.max })
            .regex(/^\+?[0-9]+$/, { message: messages.phone.regex }),
        birthDate: z.date({
            required_error: messages.birthDate.required,
        }).nullable(),
    });
};

type ProfileFormValues = z.infer<ReturnType<typeof createProfileFormSchema>>;

export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useI18n();

  const profileFormSchema = createProfileFormSchema(t);
  
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      address: '',
      postalCode: '',
      phone: '',
      birthDate: null,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    if (userData) {
      let birthDateValue: Date | null = null;
      if (userData.birthDate) {
        if (userData.birthDate instanceof Timestamp) {
          birthDateValue = userData.birthDate.toDate();
        } else if (typeof userData.birthDate === 'string') {
          // Add a time part to avoid timezone issues where it might be off by one day
          const date = new Date(`${userData.birthDate}T12:00:00`);
          if (!isNaN(date.getTime())) {
            birthDateValue = date;
          }
        }
      }

      form.reset({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        address: userData.address || '',
        postalCode: userData.postalCode || '',
        phone: userData.phone || '',
        birthDate: birthDateValue,
      });
    }
  }, [userData, form]);

  const onSubmit = (data: ProfileFormValues) => {
    if (!userDocRef) return;
    
    const updatedData = {
        ...userData,
        ...data,
        birthDate: data.birthDate ? format(data.birthDate, 'yyyy-MM-dd') : null,
    };

    setDocumentNonBlocking(userDocRef, updatedData, { merge: true });
    
    toast({
      title: t('Account.profile.toast.successTitle'),
      description: t('Account.profile.toast.successDescription'),
    });
  };

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-250px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirect is happening
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight mb-6">{t('Account.title')}</h1>
      <Tabs defaultValue="profile">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile">
            <User className="mr-2"/>
            {t('Account.profile.title')}
          </TabsTrigger>
          <TabsTrigger value="orders">
            <ShoppingBag className="mr-2"/>
            {t('Account.orders.title')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>{t('Account.profile.title')}</CardTitle>
              <CardDescription>{t('Account.profile.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('Account.profile.firstNameLabel')}</FormLabel>
                          <FormControl>
                            <Input placeholder={t('Account.profile.firstNamePlaceholder')} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('Account.profile.lastNameLabel')}</FormLabel>
                          <FormControl>
                            <Input placeholder={t('Account.profile.lastNamePlaceholder')} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('Account.profile.addressLabel')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('Account.profile.addressPlaceholder')} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid md:grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="postalCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('Account.profile.postalCodeLabel')}</FormLabel>
                            <FormControl>
                              <Input placeholder="12345" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('Account.profile.phoneLabel')}</FormLabel>
                           <FormControl>
                              <PhoneNumberInput {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="birthDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>{t('Account.profile.birthDateLabel')}</FormLabel>
                        <DatePicker field={field} />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {form.formState.isSubmitting ? t('Account.profile.submitButtonSubmitting') : t('Account.profile.submitButton')}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="orders">
           <Card>
            <CardHeader>
              <CardTitle>{t('Account.orders.title')}</CardTitle>
              <CardDescription>{t('Account.orders.description')}</CardDescription>
            </CardHeader>
            <CardContent className="text-center py-20">
               <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-muted-foreground">{t('Account.orders.noOrders')}</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
