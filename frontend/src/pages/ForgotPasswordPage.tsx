import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormAlert } from "@/components/auth/FormAlert";
import { FormField } from "@/components/auth/FormField";
import { StatusCard } from "@/components/auth/StatusCard";
import { Spinner } from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/authService";
import { parseApiError } from "@/utils/errors";
import { emailSchema } from "@/utils/validation";

const schema = z.object({ email: emailSchema });
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  const onSubmit = handleSubmit(async ({ email }) => {
    setServerError(null);
    try {
      await authService.forgotPassword({ email });
      setSentTo(email);
    } catch (error) {
      const parsed = parseApiError(error);
      // Only surface errors that don't depend on whether the account exists.
      setServerError(
        parsed.status === 400 ? "Enter a valid email address." : parsed.isNetworkError ? parsed.message : "We couldn't send the reset email right now. Please try again later.",
      );
    }
  });

  const backToLogin = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
      <ArrowLeft className="size-3.5" /> Back to sign in
    </Link>
  );

  if (sentTo) {
    return (
      <AuthLayout title="Reset your password" footer={backToLogin}>
        <StatusCard icon={MailCheck} tone="success" title="Check your email">
          <p>
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, we&apos;ve sent a link to reset
            your password. The link expires in 30 minutes.
          </p>
          <button
            type="button"
            onClick={() => setSentTo(null)}
            className="mt-4 text-sm font-medium text-primary hover:underline focus-visible:underline focus-visible:outline-none"
          >
            Use a different email
          </button>
        </StatusCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter the email you signed up with and we'll send you a reset link."
      footer={backToLogin}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && <FormAlert>{serverError}</FormAlert>}
        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            className="h-10"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
        </FormField>
        <Button type="submit" className="h-10 w-full shadow-lift" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Sending link…
            </>
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
