import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CircleCheck, KeyRound, LinkIcon } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormAlert } from "@/components/auth/FormAlert";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import { StatusCard } from "@/components/auth/StatusCard";
import { Spinner } from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/authService";
import { parseApiError } from "@/utils/errors";
import { passwordSchema } from "@/utils/validation";

const schema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" });
type FormValues = z.infer<typeof schema>;

type Outcome = null | { kind: "success" } | { kind: "invalid"; expired: boolean };

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token")?.trim() ?? "";
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const newPassword = watch("newPassword");

  const onSubmit = handleSubmit(async ({ newPassword }) => {
    setServerError(null);
    try {
      await authService.resetPassword({ token, newPassword });
      setOutcome({ kind: "success" });
    } catch (error) {
      const parsed = parseApiError(error);
      // Backend token errors are 400s with internal codes (TOKEN_NOT_FOUND / TOKEN_EXPIRED / TOKEN_EXPIRY_NULL).
      if (parsed.status === 400 && /TOKEN_|token/i.test(parsed.message) && !parsed.fieldErrors.newPassword) {
        setOutcome({ kind: "invalid", expired: /EXPIRED/i.test(parsed.message) });
        return;
      }
      if (parsed.fieldErrors.newPassword) {
        setError("newPassword", { message: "Password must be at least 6 characters" });
        return;
      }
      setServerError(parsed.message);
    }
  });

  const backToLogin = (
    <Link to="/login" className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline">
      <ArrowLeft className="size-3.5" /> Back to sign in
    </Link>
  );

  if (!token || outcome?.kind === "invalid") {
    const expired = outcome?.kind === "invalid" && outcome.expired;
    return (
      <AuthLayout title="Reset your password" footer={backToLogin}>
        <StatusCard
          icon={LinkIcon}
          tone="error"
          title={!token ? "Reset link is incomplete" : expired ? "This reset link has expired" : "This reset link is invalid"}
          actions={
            <Button asChild className="h-10">
              <Link to="/forgot-password">Request a new link</Link>
            </Button>
          }
        >
          {!token
            ? "The link you opened is missing its reset token. Request a new one below."
            : expired
              ? "Reset links are valid for 30 minutes. Request a fresh link to continue."
              : "It may have already been used or replaced by a newer link. Request a fresh one to continue."}
        </StatusCard>
      </AuthLayout>
    );
  }

  if (outcome?.kind === "success") {
    return (
      <AuthLayout title="Reset your password">
        <StatusCard
          icon={CircleCheck}
          tone="success"
          title="Password updated"
          actions={
            <Button asChild className="h-10">
              <Link to="/login">Sign in with your new password</Link>
            </Button>
          }
        >
          Your password has been reset successfully.
        </StatusCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Set a new password" description="Choose a strong password you haven't used before." footer={backToLogin}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && <FormAlert>{serverError}</FormAlert>}
        <FormField id="newPassword" label="New password" error={errors.newPassword?.message} hint={<PasswordStrengthMeter password={newPassword} />}>
          <PasswordInput
            id="newPassword"
            autoComplete="new-password"
            autoFocus
            placeholder="At least 6 characters"
            className="h-10"
            aria-invalid={!!errors.newPassword}
            aria-describedby={errors.newPassword ? "newPassword-error" : undefined}
            {...register("newPassword")}
          />
        </FormField>
        <FormField id="confirmPassword" label="Confirm new password" error={errors.confirmPassword?.message}>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            className="h-10"
            aria-invalid={!!errors.confirmPassword}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            {...register("confirmPassword")}
          />
        </FormField>
        <Button type="submit" className="h-10 w-full shadow-lift" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Updating password…
            </>
          ) : (
            <>
              <KeyRound /> Reset password
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
