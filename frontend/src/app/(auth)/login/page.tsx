"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/field-error";
import { ApiError, apiFetch } from "@/lib/api";
import type { AuthResponse } from "@/lib/types";

const schema = z.object({ email: z.email("Enter a valid email address."), password: z.string().min(1, "Enter your password.") });
type Values = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const onSubmit = handleSubmit(async (values) => {
    try {
      await apiFetch<AuthResponse>("/api/auth/login", { method: "POST", body: JSON.stringify({ ...values, device_name: "Next.js frontend" }) });
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        Object.entries(error.errors).forEach(([field, messages]) => setError(field as keyof Values, { message: messages[0] }));
        if (!Object.keys(error.errors).length) setError("root", { message: error.message });
      }
    }
  });
  return (
    <AuthFrame title="Sign in" description="Use your employee or administrator account." footer={<>New employee? <Link href="/register" className="font-medium text-primary hover:underline">Create an account</Link></>}>
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        {errors.root && <div className="border border-[#e8beb9] bg-[#fff7f6] p-3 text-sm text-[#8b342e]">{errors.root.message}</div>}
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" className="mt-2" {...register("email")} /><FieldError message={errors.email?.message} /></div>
        <div><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="current-password" className="mt-2" {...register("password")} /><FieldError message={errors.password?.message} /></div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</Button>
      </form>
    </AuthFrame>
  );
}
