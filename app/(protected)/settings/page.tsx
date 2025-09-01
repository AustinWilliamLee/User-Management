"use client";

import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition, useState } from "react";
import { useSession } from "next-auth/react";

import { SettingsSchema } from "@/schemas";
import { settings } from "@/actions/settings";
import { useCurrentUser } from "@/hooks/use-current-user";
import { FormError } from "@/components/form-error";
import { FormSuccess } from "@/components/form-success";

import { Card } from "primereact/card";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Button } from "primereact/button";

const SettingsPage = () => {
  const user = useCurrentUser();

  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();
  const { update } = useSession();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof SettingsSchema>>({
    resolver: zodResolver(SettingsSchema),
    defaultValues: {
      password: undefined,
      newPassword: undefined,
      name: user?.name || undefined,
      email: user?.email || undefined,
    },
  });

  const onSubmit = (values: z.infer<typeof SettingsSchema>) => {
    startTransition(() => {
      settings(values)
        .then((data) => {
          if (data.error) {
            setError(data.error);
          }

          if (data.success) {
            update();
            setSuccess(data.success);
          }
        })
        .catch(() => setError("Something went wrong!"));
    });
  };

  return (
    <Card className="w-[600px] mx-auto mt-6 p-6 shadow-md">
      <p className="text-2xl font-semibold text-center mb-6">⚙️ Settings</p>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {/* Name */}
        <div>
          <label className="block mb-2 font-medium">Name</label>
          <InputText
            {...register("name")}
            placeholder="John Doe"
            disabled={isPending}
            className={`w-full ${errors.name ? "p-invalid" : ""}`}
          />
          {errors.name && (
            <small className="p-error">{errors.name.message}</small>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block mb-2 font-medium">Email</label>
          <InputText
            {...register("email")}
            placeholder="john.doe@example.com"
            type="email"
            disabled={isPending}
            className={`w-full ${errors.email ? "p-invalid" : ""}`}
          />
          {errors.email && (
            <small className="p-error">{errors.email.message}</small>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block mb-2 font-medium">Password</label>
          <Password
            {...register("password")}
            placeholder="******"
            toggleMask
            feedback={false}
            disabled={isPending}
            className={`w-full ${errors.password ? "p-invalid" : ""}`}
            inputClassName="w-full"
          />
          {errors.password && (
            <small className="p-error">{errors.password.message}</small>
          )}
        </div>

        {/* New Password */}
        <div>
          <label className="block mb-2 font-medium">New Password</label>
          <Password
            {...register("newPassword")}
            placeholder="******"
            toggleMask
            feedback={false}
            disabled={isPending}
            className={`w-full ${errors.newPassword ? "p-invalid" : ""}`}
            inputClassName="w-full"
          />
          {errors.newPassword && (
            <small className="p-error">{errors.newPassword.message}</small>
          )}
        </div>

        {/* Messages */}
        <FormError message={error} />
        <FormSuccess message={success} />

        {/* Submit */}
        <Button
          disabled={isPending}
          type="submit"
          label="Save"
          icon="pi pi-save"
          className="w-full"
        />
      </form>
    </Card>
  );
};

export default SettingsPage;
