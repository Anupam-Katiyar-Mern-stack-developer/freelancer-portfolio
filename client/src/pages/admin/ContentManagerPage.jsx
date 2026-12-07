import { useState } from "react";
import { useDispatch } from "react-redux";
import { fetchSiteData } from "../../store/thunks/site.thunks.js";
import { contentResources } from "../../config/contentResources.js";
import ImageUploadField from "../../components/common/admin/ImageUploadField.jsx";
import { Plus, RefreshCw } from "lucide-react";
import { slugify } from "../../lib/admin.js";
import { contentConfigs, createEmptyForm } from "../../config/adminContent.js";
import useReduxQuery from "../../hooks/useReduxQuery.js";
import useReduxAction from "../../hooks/useReduxAction.js";
import { AdminPageHeader, AdminCard, AdminButton, FormField, CheckboxField, FormActions, Alert, DataTable, StatusBadge, ConfirmDialog } from "../../components/common/admin/index.js";
import SearchInput from "../../components/common/admin/SearchInput.jsx";
import Pagination from "../../components/common/admin/Pagination.jsx";

export default function ContentManagerPage({ type }) {
  const config = contentConfigs[type];
  const dispatch = useDispatch();
  const resource = contentResources[type];
  const module = resource.module || type;
  const query = useReduxQuery(module, resource.fetch);
  const saveAction = useReduxAction(module, resource.save);
  const deleteAction = useReduxAction(module, resource.remove);
  const [imageUploading, setImageUploading] = useState(false);
  const [form, setForm] = useState(() => createEmptyForm(config));
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const items = query.data?.items || [];
  const filtered = items.filter(item => [item.title, item.name, item.category, item.company, item.email, item.message].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase()));
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filtered.length / 10)));

  function resetForm() {
    setForm(createEmptyForm(config));
    setEditing(null);
    setShowForm(false);
    saveAction.clearError();
  }

  function edit(item) {
    const values = createEmptyForm(config);
    for (const field of config.fields) {
      values[field.name] = field.type === "list" ? (item[field.name] || []).join(", ") : item[field.name] ?? values[field.name];
    }
    if (item.coverImageKey) values.coverImageKey = item.coverImageKey;
    setForm(values);
    setEditing(item._id);
    setShowForm(true);
    setMessage("");
    saveAction.clearError();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event) {
    event.preventDefault();
    setMessage("");
    const payload = { ...form };
    for (const field of config.fields) {
      if (field.type === "list") payload[field.name] = String(payload[field.name]).split(",").map(value => value.trim()).filter(Boolean);
      if (field.type === "number") payload[field.name] = Number(payload[field.name]);
    }
    if (["projects", "services"].includes(type)) payload.slug = payload.slug.trim() || slugify(payload.title);
    const result = await saveAction.execute({ id: editing, data: payload });
    if (result.ok) {
      const wasEditing = editing !== null;
      resetForm();
      setMessage(`${config.singular[0].toUpperCase()}${config.singular.slice(1)} ${wasEditing ? "updated" : "created"} successfully.`);
      query.reload();
      if (type !== "contacts") dispatch(fetchSiteData({ force: true }));
    }
  }

  async function remove() {
    const result = await deleteAction.execute(pendingDelete._id);
    if (result.ok) {
      if (editing === pendingDelete._id) resetForm();
      setPendingDelete(null);
      setMessage("Record deleted successfully.");
      query.reload();
      if (type !== "contacts") dispatch(fetchSiteData({ force: true }));
    }
  }

  async function saveProjectImage(image) {
    const fields = { coverImage: image.url, coverImageKey: image.key };
    setForm(previous => ({ ...previous, ...fields }));
    if (editing === null) {
      setMessage("Image uploaded. Create the project to publish it with this cover.");
      return;
    }
    const result = await saveAction.execute({ id: editing, data: fields });
    if (result.ok) {
      setMessage("Project image saved and updated on the website.");
      query.reload();
      dispatch(fetchSiteData({ force: true }));
    }
  }

  const columns = [
    { key: "name", label: "Name", render: item => <div><p className="font-bold text-slate-900">{item.title || item.name}</p><p className="mt-1 max-w-md truncate text-xs text-slate-500">{item.summary || item.shortDescription || item.content || item.email || item.category}</p></div> },
    { key: "meta", label: type === "testimonials" ? "Rating" : type === "contacts" ? "Project type" : "Category", render: item => type === "testimonials" ? `${item.rating} / 5` : item.projectType || item.category || item.level || "—" },
    ...(type === "contacts" ? [] : [{ key: "status", label: "Visibility", render: item => {
      const visible = type === "testimonials" ? item.approved : item.published;
      return <StatusBadge tone={visible ? "success" : "neutral"}>{visible ? "Public" : "Draft / pending"}</StatusBadge>;
    } }]),
    { key: "actions", label: "Actions", render: item => <div className="flex gap-2"><AdminButton variant="ghost" onClick={() => edit(item)} aria-label={`Edit ${item.title || item.name}`}>Edit</AdminButton><AdminButton variant="ghost" className="!text-red-600" onClick={() => { deleteAction.clearError(); setPendingDelete(item); }} aria-label={`Delete ${item.title || item.name}`}>Delete</AdminButton></div> },
  ];

  return <>
    <AdminPageHeader title={config.title} description={config.description} action={<AdminButton onClick={() => { resetForm(); setMessage(""); setShowForm(true); }} disabled={saveAction.loading || imageUploading}><Plus size={16} />Add {config.singular}</AdminButton>} />
    <Alert variant="success" className="mb-5">{message}</Alert>
    {showForm && <AdminCard title={`${editing === null ? "New" : "Edit"} ${config.singular}`} className="mb-7">
      <form onSubmit={save} className="grid gap-5 md:grid-cols-2">
        <fieldset disabled={saveAction.loading || imageUploading} className="contents">
          {type === "projects" && <ImageUploadField label="Project cover image" folder="projects" value={form.coverImage} onBusyChange={setImageUploading}
            onChange={saveProjectImage} />}
          {config.fields.map(field => field.type === "checkbox"
            ? <CheckboxField key={field.name} label={field.label} checked={!!form[field.name]} onChange={event => setForm(previous => ({ ...previous, [field.name]: event.target.checked }))} />
            : <FormField key={field.name} label={field.label} as={field.type === "textarea" ? "textarea" : "input"}
                type={["number", "url", "email", "tel"].includes(field.type) ? field.type : "text"} required={field.required} min={field.min} max={field.max}
                step={field.type === "number" ? "any" : undefined} hint={field.type === "list" ? "Separate items with commas." : field.hint}
                className={field.type === "textarea" ? "md:col-span-2" : ""} value={form[field.name] ?? ""}
                onChange={event => setForm(previous => ({ ...previous, [field.name]: event.target.value }))} />)}
        </fieldset>
        <div className="space-y-3 md:col-span-2"><Alert>{saveAction.error}</Alert></div>
        <FormActions label={`${editing === null ? "Create" : "Update"} ${config.singular}`} loading={saveAction.loading} disabled={imageUploading} onCancel={resetForm} />
      </form>
    </AdminCard>}
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <SearchInput value={search} onChange={value => { setSearch(value); setPage(1); }} placeholder={`Search ${config.title.toLowerCase()}…`} />
      <AdminButton variant="secondary" onClick={query.reload} loading={query.loading}><RefreshCw size={15} />Refresh</AdminButton>
    </div>
    <DataTable columns={columns} rows={filtered.slice((currentPage - 1) * 10, currentPage * 10)} loading={query.loading} error={query.error} onRetry={query.reload}
      caption={config.title} emptyTitle={search ? "No matching records" : `No ${config.title.toLowerCase()} yet`} emptyDescription={search ? "Try another search." : `Use Add ${config.singular} to create your first record.`} />
    <Pagination page={currentPage} total={filtered.length} onChange={setPage} />
    <ConfirmDialog open={!!pendingDelete} title={`Delete ${config.singular}?`} description={`“${pendingDelete?.title || pendingDelete?.name || "This record"}” will be permanently removed.`}
      loading={deleteAction.loading} error={deleteAction.error} onConfirm={remove} onClose={() => setPendingDelete(null)} />
  </>;
}
