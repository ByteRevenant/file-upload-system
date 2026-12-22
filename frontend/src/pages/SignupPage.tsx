import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { ArrowRight, MailCheck } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormAlert } from "@/components/auth/FormAlert";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { StatusCard } from "@/components/auth/StatusCard";
import { Spinner } from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { parseApiError } from "@/utils/errors";
import { emailSchema, passwordSchema, usernameSchema } from "@/utils/validation";

const schema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords don't match",
  });
type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { username: "", email: "", password: "", confirmPassword: "" },
  });
  const password = watch("password");

  const onSubmit = handleSubmit(async ({ username, email, password }) => {
    setServerError(null);
    try {
      await authService.signup({ username, email, password });
      setRegisteredEmail(email);
    } catch (error) {
      const parsed = parseApiError(error);
      if (parsed.status === 409) {
        // Backend: "Email already registered" / "Username already taken"
        const field = /email/i.test(parsed.message) ? "email" : "username";
        setError(field, { message: parsed.message });
        return;
      }
      let mapped = false;
      for (const [field, message] of Object.entries(parsed.fieldErrors)) {
        if (field === "username" || field === "email" || field === "password") {
          setError(field, { message: message.charAt(0).toUpperCase() + message.slice(1) });
          mapped = true;
        }
      }
      if (!mapped) {
        setServerError(
          parsed.status && parsed.status >= 500
            ? "We couldn't finish creating your account (the verification email may have failed to send). Please try again shortly."
            : parsed.message,
        );
      }
    }
  });

  if (registeredEmail) {
    return (
      <AuthLayout title="Almost there">
        <StatusCard
          icon={MailCheck}
          tone="success"
          title="Check your inbox"
          actions={
            <Button asChild className="h-10">
              <Link to="/login">Go to sign in</Link>
            </Button>
          }
        >
          <p>
            We sent a verification link to <span className="font-medium text-foreground">{registeredEmail}</span>.
          </p>
          <p className="mt-2">You need to verify your email before you can sign in. Don&apos;t forget to check your spam folder.</p>
        </StatusCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Start storing and sharing your files in seconds."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && <FormAlert>{serverError}</FormAlert>}

        <FormField id="username" label="Username" error={errors.username?.message}>
          <Input
            id="username"
            autoComplete="username"
            autoFocus
            placeholder="jane.doe"
            className="h-10"
            aria-invalid={!!errors.username}
            aria-describedby={errors.username ? "username-error" : undefined}
            {...register("username")}
          />
        </FormField>

        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
        </FormField>

        <FormField id="password" label="Password" error={errors.password?.message} hint={<PasswordStrengthMeter password={password} />}>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            className="h-10"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
        </FormField>

        <FormField id="confirmPassword" label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className="h-10"
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            {...register("confirmPassword")}
          />
        </FormField>

        <Button type="submit" className="h-10 w-full shadow-lift" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Creating account…
            </>
          ) : (
            <>
              Create account <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
