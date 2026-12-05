import { useId } from "react";
import { getI18n, useTranslation } from "react-i18next";
import { Form, Input, Select, Switch } from "antd";
import { createSchemaFieldRule } from "antd-zod";
import { z } from "zod";

import Show from "@/components/Show";
import { useIgnorePasswordManagers } from "@/hooks/useIgnorePasswordManagers";

import { useFormNestedFieldsContext } from "./_context";

const SOUND_OPTIONS = [
  "alarm",
  "anticipate",
  "bell",
  "birdsong",
  "bloom",
  "calypso",
  "chime",
  "choo",
  "descent",
  "electronic",
  "fanfare",
  "glass",
  "gotosleep",
  "healthnotification",
  "horn",
  "ladder",
  "mailsent",
  "minuet",
  "multiwayinvitation",
  "newmail",
  "newsflash",
  "noir",
  "paymentsuccess",
  "shake",
  "sherwoodforest",
  "silence",
  "spell",
  "suspense",
  "telegraph",
  "tiptoes",
  "typewriters",
  "update",
].map((value) => ({ value, label: value }));

const LEVEL_OPTIONS = ["active", "timeSensitive", "passive", "critical"];

const AccessConfigFormFieldsProviderBark = () => {
  const { i18n, t } = useTranslation();

  const { parentNamePath } = useFormNestedFieldsContext();
  const formSchema = z.object({
    [parentNamePath]: getSchema({ i18n }),
  });
  const formRule = createSchemaFieldRule(formSchema);
  const formInst = Form.useFormInstance();
  const initialValues = getInitialValues();

  const fieldEncryptionEnabled = Form.useWatch<boolean>([parentNamePath, "encryptionEnabled"], formInst);
  const soundSelectId = useId();
  const levelSelectId = useId();
  useIgnorePasswordManagers(soundSelectId);
  useIgnorePasswordManagers(levelSelectId);

  return (
    <>
      <Form.Item name={[parentNamePath, "serverUrl"]} initialValue={initialValues.serverUrl} label={t("access.form.bark_server_url.label")} rules={[formRule]}>
        <Input autoComplete="off" placeholder={t("access.form.bark_server_url.placeholder")} />
      </Form.Item>

      <Form.Item
        name={[parentNamePath, "deviceKey"]}
        initialValue={initialValues.deviceKey}
        label={t("access.form.bark_device_key.label")}
        rules={[formRule]}
        tooltip={<span dangerouslySetInnerHTML={{ __html: t("access.form.bark_device_key.tooltip") }}></span>}
      >
        <Input autoComplete="new-password" placeholder={t("access.form.bark_device_key.placeholder")} />
      </Form.Item>

      <Form.Item name={[parentNamePath, "group"]} initialValue={initialValues.group} label={t("access.form.bark_group.label")} rules={[formRule]}>
        <Input allowClear autoComplete="off" placeholder={t("access.form.bark_group.placeholder")} />
      </Form.Item>

      <Form.Item name={[parentNamePath, "title"]} initialValue={initialValues.title} label={t("access.form.bark_title.label")} rules={[formRule]}>
        <Input allowClear autoComplete="off" placeholder={t("access.form.bark_title.placeholder")} />
      </Form.Item>

      <Form.Item name={[parentNamePath, "body"]} initialValue={initialValues.body} label={t("access.form.bark_body.label")} rules={[formRule]}>
        <Input.TextArea allowClear autoComplete="off" autoSize={{ minRows: 1, maxRows: 4 }} placeholder={t("access.form.bark_body.placeholder")} />
      </Form.Item>

      <Form.Item
        name={[parentNamePath, "sound"]}
        initialValue={initialValues.sound}
        label={t("access.form.bark_sound.label")}
        rules={[formRule]}
        tooltip={<span dangerouslySetInnerHTML={{ __html: t("access.form.bark_sound.tooltip") }}></span>}
      >
        <Select allowClear autoComplete="off" id={soundSelectId} options={SOUND_OPTIONS} placeholder={t("access.form.bark_sound.placeholder")} />
      </Form.Item>

      <Form.Item
        name={[parentNamePath, "level"]}
        initialValue={initialValues.level}
        label={t("access.form.bark_level.label")}
        rules={[formRule]}
        tooltip={<span dangerouslySetInnerHTML={{ __html: t("access.form.bark_level.tooltip") }}></span>}
      >
        <Select
          allowClear
          autoComplete="off"
          id={levelSelectId}
          options={LEVEL_OPTIONS.map((value) => ({
            value,
            label: t(`access.form.bark_level.option.${value}`),
          }))}
          placeholder={t("access.form.bark_level.placeholder")}
        />
      </Form.Item>

      <Form.Item
        name={[parentNamePath, "encryptionEnabled"]}
        initialValue={initialValues.encryptionEnabled}
        label={t("access.form.bark_encryption_enabled.label")}
        rules={[formRule]}
        valuePropName="checked"
      >
        <Switch />
      </Form.Item>

      <Show when={fieldEncryptionEnabled}>
        <Form.Item
          name={[parentNamePath, "encryptionKey"]}
          initialValue={initialValues.encryptionKey}
          label={t("access.form.bark_encryption_key.label")}
          rules={[
            formRule,
            {
              validator: (_, value) => {
                if (!formInst.getFieldValue([parentNamePath, "encryptionEnabled"])) {
                  return Promise.resolve();
                }

                const length = String(value ?? "").length;
                if (length === 16 || length === 24 || length === 32) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(t("access.form.bark_encryption_key.errmsg.invalid")));
              },
            },
          ]}
        >
          <Input.Password autoComplete="new-password" placeholder={t("access.form.bark_encryption_key.placeholder")} />
        </Form.Item>
      </Show>
    </>
  );
};

const getInitialValues = (): Nullish<z.infer<ReturnType<typeof getSchema>>> => {
  return {
    serverUrl: "",
    deviceKey: "",
    group: "",
    title: "",
    body: "",
    sound: undefined,
    level: undefined,
    encryptionEnabled: false,
    encryptionKey: "",
  };
};

const getSchema = ({ i18n = getI18n() }: { i18n: ReturnType<typeof getI18n> }) => {
  const { t: _ } = i18n;

  return z.object({
    serverUrl: z.string().trim().nonempty(),
    deviceKey: z.string().trim().nonempty(),
    group: z.string().nullish(),
    title: z.string().nullish(),
    body: z.string().nullish(),
    sound: z.string().nullish(),
    level: z.string().nullish(),
    encryptionEnabled: z.boolean(),
    encryptionKey: z.string().nullish(),
  });
};

const _default = Object.assign(AccessConfigFormFieldsProviderBark, {
  getInitialValues,
  getSchema,
});

export default _default;
