'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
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
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import flags from 'react-phone-number-input/flags';
import 'react-phone-number-input/style.css'


const profileFormSchema = z.object({
  firstName: z.string().min(2, { message: 'First name must be at least 2 characters.' }),
  lastName: z.string().min(2, { message: 'Last name must be at least 2 characters.' }),
  address: z.string().min(5, { message: 'Address is too short.' }),
  postalCode: z.string().min(4, { message: 'Postal code is too short.' }),
  phone: z.string().refine(isValidPhoneNumber, { message: 'Invalid phone number.' }),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Please use YYYY-MM-DD format.' }),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useI18n();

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
      birthDate: '',
    },
  });

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    if (userData) {
      form.reset({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        address: userData.address || '',
        postalCode: userData.postalCode || '',
        phone: userData.phone || '',
        birthDate: userData.birthDate || '',
      });
    }
  }, [userData, form]);

  const onSubmit = (data: ProfileFormValues) => {
    if (!userDocRef) return;
    
    const updatedData = {
        ...userData,
        ...data,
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
                            <Controller
                                name="phone"
                                control={form.control}
                                render={({ field }) => (
                                    <PhoneInput
                                    {...field}
                                    flags={flags}
                                    international
                                    withCountryCallingCode
                                    value={field.value}
                                    onChange={field.onChange}
                                    className="phone-input"
                                    />
                                )}
                                />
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
                      <FormItem>
                        <FormLabel>{t('Account.profile.birthDateLabel')}</FormLabel>
                        <FormControl>
                          <Input placeholder="YYYY-MM-DD" {...field} />
                        </FormControl>
                         <FormDescription>{t('Account.profile.birthDateDescription')}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('Account.profile.submitButton')}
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
