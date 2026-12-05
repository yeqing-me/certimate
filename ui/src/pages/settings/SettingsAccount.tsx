import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useMount } from "ahooks";
import { App, Button, Divider, Flex, Form, Input, Select, Skeleton, Switch, Typography } from "antd";
import { createSchemaFieldRule } from "antd-zod";
import { z } from "zod";

import Show from "@/components/Show";
import { accessProvidersMap } from "@/domain/provider";
import { type LoginNotificationSettingsContent, SETTINGS_NAMES, type SettingsModel } from "@/domain/settings";
import { useAntdForm } from "@/hooks";
import { authWithPassword, getAuthStore, save as saveAdmin } from "@/repository/admin";
import { list as listAccesses } from "@/repository/access";
import { get as getSettings, save as saveSettings } from "@/repository/settings";
import { unwrapErrMsg } from "@/utils/error";

const SettingsAccount = () => {
  const { t } = useTranslation();

  return (
    <>
      <h2>{t("settings.account.username.title")}</h2>
      <SettingsAccountUsername className="md:max-w-160" />

      <Divider />

      <h2>{t("settings.account.password.title")}</h2>
      <SettingsAccountPassword className="md:max-w-160" />

      <Divider />

      <h2>{t("settings.account.login_notification.title")}</h2>
      <SettingsAccountLoginNotification className="md:max-w-160" />

      {/* <Divider />

      <h2>{t("settings.account.2fa.title")}</h2>
      <div>TODO ...</div> */}
    </>
  );
};

const SettingsAccountUsername = ({ className, style }: { className?: string; style?: React.CSSProperties }) => {
  const navigate = useNavigate();

  const { t } = useTranslation();

  const { message, notification } = App.useApp();

  const formSchema = z.object({
    username: z.email(),
  });
  const formRule = createSchemaFieldRule(formSchema);
  const {
    form: formInst,
    formPending,
    formProps,
  } = useAntdForm<z.infer<typeof formSchema>>({
    initialValues: {
      username: getAuthStore().record?.email,
    },
    onSubmit: async (values) => {
      try {
        await saveAdmin({ email: values.username });

        message.success(t("common.text.operation_succeeded"));

        setTimeout(() => {
          getAuthStore().clear();
          navigate("/login");
        }, 500);
      } catch (err) {
        notification.error({ title: t("common.text.request_error"), description: unwrapErrMsg(err) });

        throw err;
      }
    },
  });
  const [formVisible, setFormVisible] = useState(false);
  const [formChanged, setFormChanged] = useState(false);

  const handleInputChange = () => {
    setFormChanged(formInst.getFieldValue("username") !== formProps.initialValues?.username);
  };

  const handleEditClick = () => {
    setFormVisible(true);
    formInst.resetFields();
  };

  const handleCancelClick = () => {
    setFormVisible(false);
    setFormChanged(false);
  };

  return (
    <div className={className} style={style}>
      <Form {...formProps} form={formInst} disabled={formPending} layout="vertical">
        {formVisible ? (
          <>
            <Form.Item name="username" label={t("settings.account.username.form.email.label")} rules={[formRule]}>
              <Input autoFocus placeholder={t("settings.account.username.form.email.placeholder")} onChange={handleInputChange} />
            </Form.Item>

            <Form.Item>
              <Flex align="center" gap="small">
                <Button type="primary" htmlType="submit" disabled={!formChanged} loading={formPending}>
                  {t("common.button.save")}
                </Button>
                <Button disabled={formPending} onClick={handleCancelClick}>
                  {t("common.button.cancel")}
                </Button>
              </Flex>
            </Form.Item>
          </>
        ) : (
          <>
            <div className="mb-2">
              <Typography.Text type="secondary">{t("settings.account.username.tips")}</Typography.Text>
            </div>
            <div className="mb-2">
              <Typography.Text>{getAuthStore().record?.email}</Typography.Text>
            </div>

            <Button onClick={handleEditClick}>{t("settings.account.username.button.label")}</Button>
          </>
        )}
      </Form>
    </div>
  );
};

const SettingsAccountPassword = ({ className, style }: { className?: string; style?: React.CSSProperties }) => {
  const navigate = useNavigate();

  const { t } = useTranslation();

  const { message, notification } = App.useApp();

  const formSchema = z
    .object({
      oldPassword: z.string().min(10).max(256),
      newPassword: z.string().min(10).max(256),
      confirmPassword: z.string().min(10).max(256),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      error: t("settings.account.password.form.email.password.errmsg.not_matched"),
      path: ["confirmPassword"],
    });
  const formRule = createSchemaFieldRule(formSchema);
  const {
    form: formInst,
    formPending,
    formProps,
  } = useAntdForm({
    initialValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    onSubmit: async (values) => {
      try {
        await authWithPassword(getAuthStore().record!.email, values.oldPassword);
        await saveAdmin({ password: values.newPassword, passwordConfirm: values.confirmPassword });

        message.success(t("common.text.operation_succeeded"));

        setTimeout(() => {
          getAuthStore().clear();
          navigate("/login");
        }, 500);
      } catch (err) {
        notification.error({ title: t("common.text.request_error"), description: unwrapErrMsg(err) });

        throw err;
      }
    },
  });
  const [formVisible, setFormVisible] = useState(false);
  const [formChanged, setFormChanged] = useState(false);

  const handleInputChange = () => {
    const values = formInst.getFieldsValue();
    setFormChanged(!!values.oldPassword && !!values.newPassword && !!values.confirmPassword);
  };

  const handleEditClick = () => {
    setFormVisible(true);
    formInst.resetFields();
  };

  const handleCancelClick = () => {
    setFormVisible(false);
    setFormChanged(false);
  };

  return (
    <div className={className} style={style}>
      <Form {...formProps} form={formInst} disabled={formPending} layout="vertical">
        {formVisible ? (
          <>
            <Form.Item name="oldPassword" label={t("settings.account.password.form.email.old_password.label")} rules={[formRule]}>
              <Input.Password autoFocus placeholder={t("settings.account.password.form.email.old_password.placeholder")} onChange={handleInputChange} />
            </Form.Item>

            <Form.Item name="newPassword" label={t("settings.account.password.form.email.new_password.label")} rules={[formRule]}>
              <Input.Password placeholder={t("settings.account.password.form.email.new_password.placeholder")} onChange={handleInputChange} />
            </Form.Item>

            <Form.Item name="confirmPassword" label={t("settings.account.password.form.email.confirm_password.label")} rules={[formRule]}>
              <Input.Password placeholder={t("settings.account.password.form.email.confirm_password.placeholder")} onChange={handleInputChange} />
            </Form.Item>

            <Form.Item>
              <Flex align="center" gap="small">
                <Button type="primary" htmlType="submit" disabled={!formChanged} loading={formPending}>
                  {t("common.button.save")}
                </Button>
                <Button disabled={formPending} onClick={handleCancelClick}>
                  {t("common.button.cancel")}
                </Button>
              </Flex>
            </Form.Item>
          </>
        ) : (
          <>
            <div className="mb-2">
              <Typography.Text type="secondary">{t("settings.account.password.tips")}</Typography.Text>
            </div>

            <Button onClick={handleEditClick}>{t("settings.account.password.button.label")}</Button>
          </>
        )}
      </Form>
    </div>
  );
};

const SettingsAccountLoginNotification = ({ className, style }: { className?: string; style?: React.CSSProperties }) => {
  const { t } = useTranslation();

  const { message, notification } = App.useApp();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changed, setChanged] = useState(false);
  const [model, setModel] = useState<SettingsModel<LoginNotificationSettingsContent>>();
  const [enabled, setEnabled] = useState(false);
  const [accessIds, setAccessIds] = useState<string[]>([]);
  const [accessOptions, setAccessOptions] = useState<Array<{ label: string; value: string }>>([]);

  useMount(async () => {
    try {
      const [settings, accesses] = await Promise.all([
        getSettings(SETTINGS_NAMES.LOGIN_NOTIFICATION) as Promise<SettingsModel<LoginNotificationSettingsContent>>,
        listAccesses(),
      ]);

      setModel(settings);
      setEnabled(settings.content.enabled ?? false);
      setAccessIds(settings.content.accessIds ?? []);
      setAccessOptions(
        accesses.items
          .filter((item) => item.reserve === "notif")
          .map((item) => {
            const provider = accessProvidersMap.get(item.provider);
            return {
              label: provider ? `${item.name} (${t(provider.name)})` : item.name,
              value: item.id,
            };
          })
      );
    } catch (err) {
      notification.error({ title: t("common.text.request_error"), description: unwrapErrMsg(err) });
    } finally {
      setLoading(false);
    }
  });

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const input = document.getElementById("login-notification-channels") as HTMLInputElement | null;
    if (!input) {
      return;
    }

    const apply = () => {
      if (input.type !== "search") {
        input.type = "search";
      }
      input.readOnly = true;
      input.setAttribute("autocomplete", "off");
      input.setAttribute("data-bwignore", "true");
      input.setAttribute("data-1p-ignore", "true");
    };

    apply();

    const observer = new MutationObserver(apply);
    observer.observe(input, { attributes: true, attributeFilter: ["type"] });
    return () => observer.disconnect();
  }, [enabled, loading]);

  const isFormChanged = (nextEnabled: boolean, nextAccessIds: string[]) => {
    const saved = model?.content;
    return nextEnabled !== (saved?.enabled ?? false) || nextAccessIds.join("\n") !== (saved?.accessIds ?? []).join("\n");
  };

  const handleSave = async () => {
    if (enabled && accessIds.length === 0) {
      return;
    }

    setSaving(true);
    try {
      const record = {
        ...(model ?? {}),
        id: model?.id ?? "",
        name: SETTINGS_NAMES.LOGIN_NOTIFICATION,
        content: { enabled, accessIds },
      } as SettingsModel<LoginNotificationSettingsContent>;

      setModel(await saveSettings<LoginNotificationSettingsContent>(record));
      setChanged(false);
      message.success(t("common.text.operation_succeeded"));
    } catch (err) {
      notification.error({ title: t("common.text.request_error"), description: unwrapErrMsg(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={className} style={style}>
      <Show when={!loading} fallback={<Skeleton active />}>
        <Form layout="vertical">
          <Form.Item label={t("settings.account.login_notification.form.enabled.label")}>
            <Switch
              checked={enabled}
              onChange={(checked) => {
                setEnabled(checked);
                setChanged(isFormChanged(checked, accessIds));
              }}
            />
          </Form.Item>

          {enabled && (
            <Form.Item
              label={t("settings.account.login_notification.form.access_ids.label")}
              extra={accessIds.length === 0 ? t("settings.account.login_notification.form.access_ids.help_empty") : void 0}
              required
            >
              <Select
                allowClear
                mode="multiple"
                showSearch={false}
                autoComplete="off"
                id="login-notification-channels"
                notFoundContent={t("settings.account.login_notification.form.access_ids.empty")}
                options={accessOptions}
                placeholder={t("settings.account.login_notification.form.access_ids.placeholder")}
                value={accessIds}
                onChange={(values: string[]) => {
                  setAccessIds(values);
                  setChanged(isFormChanged(enabled, values));
                }}
              />
            </Form.Item>
          )}

          <Form.Item>
            <Button type="primary" disabled={!changed || (enabled && accessIds.length === 0)} loading={saving} onClick={handleSave}>
              {t("common.button.save")}
            </Button>
          </Form.Item>
        </Form>
      </Show>
    </div>
  );
};

export default SettingsAccount;
