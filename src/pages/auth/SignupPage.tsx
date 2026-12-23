import { Alert, Button } from "antd";
import { useNavigate } from "react-router";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { NewPasswordField } from "@/components/auth/NewPasswordField";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { CustomInput } from "@/components/ui/CustomInput";
import { useForm } from "@/hooks/useForm";
import { getFormTrace } from "@/lib/authTrace";
import { fakeRequest } from "@/lib/fakeRequest";
import { signupSchema } from "@/lib/schemas";

const EMAIL_TAKEN = "An account with this email already exists.";

export function SignupPage() {
  const navigate = useNavigate();

  const { formProps, fieldErrors, setFieldErrors, formError, isPending } = useForm({
    schema: signupSchema,
    onSubmit: async ({ email }) => {
      await fakeRequest();
      if (email.includes("taken")) {
        setFieldErrors({ email: EMAIL_TAKEN });
        return;
      }
      navigate(`/verify-email?state=sent&email=${encodeURIComponent(email)}`);
    },
  });

  const isEmailTaken = fieldErrors.email === EMAIL_TAKEN;

  return (
    <>
      <AuthHeading
        trace={getFormTrace("signup", isPending, isEmailTaken && "409 Conflict")}
        title="Create your account"
        description="Free for 10 monitors and a public status page. No card needed."
      />
      <OAuthButtons />

      <form {...formProps} className="flex flex-col gap-4">
        <CustomInput label="Name" name="name" autoComplete="name" placeholder="Arjun Kapoor" error={fieldErrors.name} />
        <CustomInput
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          error={fieldErrors.email}
        />
        <NewPasswordField label="Password" error={fieldErrors.password} />

        {formError && <Alert type="error" showIcon title={formError} />}

        <Button type="primary" htmlType="submit" size="large" shape="round" block loading={isPending} className="mt-2">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-xs text-subtle">
        By creating an account you agree to the Terms of Service and Privacy Policy.
      </p>
    </>
  );
}
