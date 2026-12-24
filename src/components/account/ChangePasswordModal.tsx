import { useQuery } from "@tanstack/react-query";
import { Alert, Button, Modal } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import { sessionsQuery, useRevokeSessions, useSaveSecurity } from "@/api/account";
import { NewPasswordField } from "@/components/auth/NewPasswordField";
import { SwitchField } from "@/components/ui/SwitchField";
import { CustomInput } from "@/components/ui/CustomInput";
import { useForm } from "@/hooks/useForm";
import { useToast } from "@/hooks/useToast";
import { plural } from "@/lib/format";
import { changePasswordSchema } from "@/lib/schemas";
import type { SecurityState } from "@/types/account";

type ChangePasswordModalProps = { security: SecurityState; open: boolean; onClose: () => void };

export function ChangePasswordModal({ security, open, onClose }: ChangePasswordModalProps) {
  return (
    <Modal open={open} onCancel={onClose} title="Change password" footer={null} destroyOnHidden width="28rem">
      <PasswordForm security={security} onDone={onClose} />
    </Modal>
  );
}

function PasswordForm({ security, onDone }: { security: SecurityState; onDone: () => void }) {
  const toast = useToast();
  const save = useSaveSecurity();
  const revoke = useRevokeSessions();
  const { data: sessions = [] } = useQuery(sessionsQuery);
  const [signOutOthers, setSignOutOthers] = useState(true);
  const others = sessions.filter((session) => !session.isCurrent);

  const { formProps, fieldErrors, formError, isPending } = useForm({
    schema: changePasswordSchema,
    onSubmit: async (values) => {
      await save.mutateAsync({ ...security, passwordChangedAt: Date.now() });
      if (values.signOutOthers && others.length) revoke.mutate(others.map((session) => session.id));
      toast.success(
        "Password changed",
        values.signOutOthers && others.length ? `${plural(others.length, "other session")} signed out` : undefined,
      );
      onDone();
    },
  });

  return (
    <form {...formProps} className="flex flex-col gap-4 pt-2">
      {formError && <Alert type="error" showIcon title={formError} />}
      <CustomInput
        label="Current password"
        name="currentPassword"
        type="password"
        autoFocus
        autoComplete="current-password"
        labelAction={
          <Link to="/forgot-password" className="text-xs">
            Forgot?
          </Link>
        }
        error={fieldErrors.currentPassword}
      />
      <NewPasswordField label="New password" error={fieldErrors.password} />
      <CustomInput
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />
      <SwitchField
        name="signOutOthers"
        label="Sign out of other sessions"
        hint="Recommended if you think someone else knows your password."
        checked={signOutOthers}
        onChange={setSignOutOthers}
      />
      <div className="flex justify-end gap-2">
        <Button onClick={onDone}>Cancel</Button>
        <Button type="primary" htmlType="submit" loading={isPending}>
          Update password
        </Button>
      </div>
    </form>
  );
}
