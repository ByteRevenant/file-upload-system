import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { FormAlert } from "@/components/auth/FormAlert";
import { FormField } from "@/components/auth/FormField";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Spinner } from "@/components/common/Spinner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { parseApiError } from "@/utils/errors";
import { loadRememberedLogin } from "@/utils/session";

const schema = z.object({
  usernameOrEmail: z.string().trim().min(1, "Enter your username or email"),
  password: z.string().min(1, "Enter your password"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const remembered = loadRememberedLogin();
  const [remember, setRemember] = useState(Boolean(remembered));
  const [serverError, setServerError] = useState<{ message: string; unverified: boolean } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { usernameOrEmail: remembered ?? "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await login(values, { remember });
      toast.success("Welcome back!");
      navigate(from && from.startsWith("/") && !from.startsWith("//") ? from : "/dashboard", { replace: true });
    } catch (error) {
      const parsed = parseApiError(error);
      setServerError({
        message: parsed.status === 401 ? "Incorrect username/email or password." : parsed.message,
        unverified: parsed.status === 403,
      });
    }
  });

  return (
    <AuthLayout
      title="Sign in to FileFlow"
      description="Welcome back! Enter your details to access your files."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {serverError && (
          <FormAlert variant="error">
            {serverError.message}
            {serverError.unverified && (
              <span className="mt-1 block text-red-700/80">Check your inbox for the verification link we sent when you signed up.</span>
            )}
          </FormAlert>
        )}

        <FormField id="usernameOrEmail" label="Username or email" error={errors.usernameOrEmail?.message}>
          <Input
            id="usernameOrEmail"
            autoComplete="username"
            autoFocus={!remembered}
            placeholder="you@example.com"
            aria-invalid={!!errors.usernameOrEmail}
            aria-describedby={errors.usernameOrEmail ? "usernameOrEmail-error" : undefined}
            className="h-10"
            {...register("usernameOrEmail")}
          />
        </FormField>

        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
          labelAside={
            <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            autoFocus={Boolean(remembered)}
            placeholder="••••••••"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            className="h-10"
            {...register("password")}
          />
        </FormField>

        <div className="flex items-center gap-2">
          <Checkbox id="remember" checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
          <Label htmlFor="remember" className="cursor-pointer text-sm font-normal text-muted-foreground">
            Remember me on this device
          </Label>
        </div>

        <Button type="submit" className="h-10 w-full shadow-lift" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Signing in…
            </>
          ) : (
            <>
              Sign in <ArrowRight />
            </>
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
