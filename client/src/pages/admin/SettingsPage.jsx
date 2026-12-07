import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchSettings, saveSettings, deleteSettings } from "../../store/thunks/settings.thunks.js";
import { fetchSiteData } from "../../store/thunks/site.thunks.js";
import { settingsFields } from "../../config/adminContent.js";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import useReduxAction from "../../hooks/useReduxAction.js";
import { AdminPageHeader, AdminCard, AdminButton, FormField, FormActions, Alert, LoadingState, ConfirmDialog } from "../../components/common/admin/index.js";
import ImageUploadField from "../../components/common/admin/ImageUploadField.jsx";
import ResumeUploadField from "../../components/common/admin/ResumeUploadField.jsx";

export default function SettingsPage() {
  const dispatch = useDispatch();
  const query = useReduxQuery("settings", fetchSettings);
  const action = useReduxAction("settings", saveSettings);
  const deleteAction = useReduxAction("settings", deleteSettings);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [form, setForm] = useState({});
  const [saved, setSaved] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

  async function saveProfileImage(image) {
    setSaved("");
    const result = await action.execute({ profileImageUrl: image.url });
    if (result.ok) {
      setForm(previous => ({ ...previous, profileImageUrl: image.url }));
      setSaved("Profile photo saved and updated on your website.");
      dispatch(fetchSiteData({ force: true }));
    }
  }

  async function saveResumeFile(file) {
    setSaved("");
    const result = await action.execute({ resumeUrl: file.url });
    if (result.ok) {
      setForm(previous => ({ ...previous, resumeUrl: result.data.settings?.resumeUrl || file.url }));
      setSaved("Resume uploaded and saved to your website.");
      query.reload();
      dispatch(fetchSiteData({ force: true }));
    } else {
      throw new Error("Resume URL could not be saved.");
    }
  }

  useEffect(() => {
    if (query.data) setForm(Object.fromEntries(settingsFields.map(field => [field.name, query.data.settings?.[field.name] || ""])));
  }, [query.data]);

  async function save(event) {
    event.preventDefault();
    setSaved("");
    const payload = Object.fromEntries(settingsFields.map(field => [field.name, form[field.name] || ""]));
    const result = await action.execute(payload);
    if (result.ok) {
      setForm(Object.fromEntries(settingsFields.map(field => [field.name, result.data.settings?.[field.name] || ""])));
      setSaved("Settings saved successfully.");
      query.reload();
      dispatch(fetchSiteData({ force: true }));
    }
  }

  async function remove() {
    const result = await deleteAction.execute();
    if (result.ok) {
      setConfirmDelete(false);
      setSaved("Saved settings deleted. Save the form to create them again.");
      query.reload();
      dispatch(fetchSiteData({ force: true }));
    }
  }

  return <>
    <AdminPageHeader title="Site Settings" description="Manage your brand, public contact details and portfolio copy."
      action={query.data?.settings && <AdminButton variant="secondary" disabled={action.loading || deleteAction.loading || imageUploading} onClick={() => { deleteAction.clearError(); setConfirmDelete(true); }}>Delete saved settings</AdminButton>} />
    {query.loading ? <LoadingState /> : query.error ? <Alert action={<AdminButton variant="ghost" onClick={query.reload}>Retry</AdminButton>}>{query.error}</Alert>
      : <AdminCard title="Portfolio settings" description="Changes become visible on the public website after saving." className="max-w-5xl">
        <form onSubmit={save} className="grid gap-5 md:grid-cols-2">
          <fieldset disabled={action.loading || imageUploading || deleteAction.loading} className="contents">
            {settingsFields.map(field => field.name === "profileImageUrl"
              ? <ImageUploadField key={field.name} label="Profile photo" folder="settings" value={form.profileImageUrl} onChange={saveProfileImage} onBusyChange={setImageUploading} />
              : field.name === "resumeUrl"
                ? <ResumeUploadField key={field.name} value={form.resumeUrl} onUploadSaved={saveResumeFile} onBusyChange={setImageUploading}
                  onChange={event => { setSaved(""); setForm(previous => ({ ...previous, resumeUrl: event.target.value })); }} />
              : <FormField key={field.name} label={field.label} hint={field.hint} type={field.type || "text"} as={field.type === "textarea" ? "textarea" : "input"}
              className={field.type === "textarea" ? "md:col-span-2" : ""} value={form[field.name] || ""}
              onChange={event => { setSaved(""); setForm(previous => ({ ...previous, [field.name]: event.target.value })); }} />)}
          </fieldset>
          <div className="md:col-span-2"><Alert>{action.error}</Alert>{saved && <Alert variant="success">{saved}</Alert>}</div>
          <FormActions label="Save settings" loading={action.loading} disabled={imageUploading || deleteAction.loading} />
        </form>
      </AdminCard>}
    <ConfirmDialog open={confirmDelete} title="Delete saved site settings?" description="This removes your saved portfolio copy and contact details. You can create new settings by saving the form again."
      loading={deleteAction.loading} error={deleteAction.error} onConfirm={remove} onClose={() => setConfirmDelete(false)} />
  </>;
}
