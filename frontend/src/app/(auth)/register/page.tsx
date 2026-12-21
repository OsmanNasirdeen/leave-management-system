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

const schema = z.object({ name: z.string().trim().min(1, "Enter your name.").max(255), email: z.email("Enter a valid email address.").max(255), password: z.string().min(8, "Use at least 8 characters."), password_confirmation: z.string() }).refine((data) => data.password === data.password_confirmation, { path: ["password_confirmation"], message: "Passwords do not match." });
type Values = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", password: "", password_confirmation: "" } });
  const onSubmit = handleSubmit(async (values) => {
    try {
      await apiFetch<AuthResponse>("/api/auth/register", { method: "POST", body: JSON.stringify(values) });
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
    <AuthFrame title="Create employee account" description="Your account starts with the employee role." footer={<>Already registered? <Link href="/login" className="font-medium text-primary hover:underline">Sign in</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {errors.root && <div className="border border-[#e8beb9] bg-[#fff7f6] p-3 text-sm text-[#8b342e]">{errors.root.message}</div>}
        <div><Label htmlFor="name">Name</Label><Input id="name" autoComplete="name" className="mt-2" {...register("name")} /><FieldError message={errors.name?.message} /></div>
        <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" className="mt-2" {...register("email")} /><FieldError message={errors.email?.message} /></div>
        <div><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" className="mt-2" {...register("password")} /><FieldError message={errors.password?.message} /></div>
        <div><Label htmlFor="password_confirmation">Confirm password</Label><Input id="password_confirmation" type="password" autoComplete="new-password" className="mt-2" {...register("password_confirmation")} /><FieldError message={errors.password_confirmation?.message} /></div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Create account"}</Button>
      </form>
    </AuthFrame>
  );
}
