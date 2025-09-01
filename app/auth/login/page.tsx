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
import { FormError } from "@/components/form-error";
import { FormSuccess } from "@/components/form-success";
import { login } from "@/actions/login";
import { LoginSchema } from '@/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { useSearchParams } from 'next/navigation';

const Login = () => {
  const toast = useRef<Toast>(null);
  const { show } = useToast();

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");
  const urlError = searchParams.get("error") === "OAuthAccountNotLinked"
    ? "Email already in use with different provider!"
    : "";

  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof LoginSchema>) => {
    setError("");
    setSuccess("");
    console.log("Submitting login form with values:", values, "and callbackUrl:", callbackUrl);

    startTransition(() => {
      login(values, callbackUrl)
        .then((data) => {
          console.log("data from login action:", data);

          if (data?.error) {
            form.reset();
            setError(data.error);
          }

          if (data?.success) {
            form.reset();
            setSuccess(data.success);
          }
        })
        .catch(() => setError("Something went wrongd"));
    });
  };

  return (
    <>
      <Head>
        <title>Login Page</title>
      </Head>
      <Toast ref={toast} />
      <Card className='md:w-md shadow-2xl'>
        <div className='flex flex-1 flex-col justify-center px-6 lg:px-8'>
          <div className='sm:mx-auto sm:w-full sm:max-w-sm'>
            <img
              alt='Your Company'
              src='https://www.chid.com.mm/storage/settings/January2023/nAIWOiA53QWrfeRsuz8w.png'
              className='mx-auto h-10 w-auto'
            />
            <h2 className='mt-10 text-center text-2xl/9 font-bold tracking-tight text-gray-900'>
              Login Form
            </h2>
          </div>

          <div className='mt-10 sm:mx-auto sm:w-full sm:max-w-sm'>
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
                      <label>Email</label>
                      <InputText
                        onBlur={onBlur}
                        onChange={onChange}
                        value={value}
                        placeholder={`Enter your email`}
                        className={`border-1 border-gray-100 ${form.formState.errors.email ? 'p-invalid' : ''}`}
                      />
                      <ErrorMessage name='username' />
                    </div>
                  )}
                />

                <Controller
                  name='password'
                  control={form.control}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <div className='flex flex-col gap-2'>
                      <label>Password</label>
                      <Password
                        onBlur={onBlur}
                        onChange={onChange}
                        value={value}
                        toggleMask
                        placeholder={`Enter your password`}
                        className={`border-1 border-gray-100 ${form.formState.errors.password ? 'p-invalid' : ''}`}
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

export default Login;
