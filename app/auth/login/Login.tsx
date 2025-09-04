'use client';
import ErrorMessage from '@/components/ErrorMessage';
import { ToastSeverity, useToast } from '@/context/ToastContext';
import Head from 'next/head';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Toast } from 'primereact/toast';
import { useRef, useState, useTransition } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { login } from "@/actions/login";
import { LoginSchema } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { DEFAULT_LOGIN_REDIRECT } from '@/routes';

const LoginClient = () => {
  const toast = useRef<Toast>(null);
  const { show } = useToast();
  const router  = useRouter();

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof LoginSchema>) => {
    startTransition(() => {
      login(values, callbackUrl)
        .then((data) => {

          if (data?.error) {
            show(data.error, 'error' as ToastSeverity);
            form.reset();
          }

          if (data.success) {
            show(data.message, 'success' as ToastSeverity);
            router.push(callbackUrl || DEFAULT_LOGIN_REDIRECT);  // manual redirect
            form.reset();
          }
        })
        .catch(() => show('Something went wrong', 'error' as ToastSeverity))
    });
  };

  return (
    <>
      <Head>
        <title>Login Page</title>
      </Head>
      <Toast ref={toast} />
      <Card className='md:w-md shadow-2xl text'>
        <div className='flex flex-1 flex-col justify-center px-4 lg:px-6'>
          <div className='sm:mx-auto sm:w-full sm:max-w-sm'>
            <img
              alt='Your Company'
              src='https://www.chid.com.mm/storage/settings/January2023/nAIWOiA53QWrfeRsuz8w.png'
              className='mx-auto h-14 w-auto'
            />
            <h2 className='mt-6 text-center text-xl font-bold tracking-tight text-gray-500'>
              Login Form
            </h2>
          </div>

          <div className='mt-6 sm:mx-auto sm:w-full sm:max-w-sm'>
            <FormProvider {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='space-y-6'
              >
                <Controller
                  name='email'
                  control={form.control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <div className='flex flex-col gap-2'>
                      <label className='text-sm'>Email</label>
                      <InputText
                        type='email'
                        onBlur={onBlur}
                        onChange={onChange}
                        value={value}
                        placeholder={`Enter your email`}
                        className={`text-sm border-1 border-gray-100 ${form.formState.errors.email ? 'p-invalid' : ''}`}
                      />
                      <ErrorMessage name='email' />
                    </div>
                  )}
                />

                <Controller
                  name='password'
                  control={form.control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <div className='flex flex-col gap-2'>
                      <label className='text-sm'>Password</label>
                      <Password
                        onBlur={onBlur}
                        onChange={onChange}
                        value={value}
                        toggleMask
                        placeholder={`Enter your password`}
                        className={`text-sm border-1 border-gray-100 ${form.formState.errors.password ? 'p-invalid' : ''}`}
                      />
                      <ErrorMessage name='password' />
                    </div>
                  )}
                />

                <div className='w-full mt-5'>
                  <Button
                    label='Login'
                    rounded
                    loading={isPending}
                    className='w-full'
                  />
                </div>
              </form>
            </FormProvider>
          </div>
        </div>
      </Card>
    </>
  );
};

export default LoginClient;
