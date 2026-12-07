import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import useReduxQuery from '../../hooks/useReduxQuery.js';
import useReduxAction from '../../hooks/useReduxAction.js';
import { fetchRequirementInvite, submitRequirements } from '../../store/thunks/onboarding.thunks.js';
import { AdminCard, AdminButton, FormField, Alert, LoadingState } from '../../components/common/admin/index.js';
import Logo from '../../components/common/Logo.jsx';

const fields = [
  { name: 'businessName', label: 'Business / brand name' },
  { name: 'phone', label: 'Phone with country code', type: 'tel' },
  { name: 'projectType', label: 'Project type', options: ['Business Website', 'Restaurant Website', 'Ecommerce', 'Custom Web Application', 'Admin / CRM System', 'Other'] },
  { name: 'targetMarket', label: 'Target customers / location' },
  { name: 'projectGoals', label: 'What should this project achieve?', multiline: true },
  { name: 'requiredPages', label: 'Pages and features you need', multiline: true, placeholder: 'Home, about, menu, gallery, bookings, contact…' },
  { name: 'bookingSystem', label: 'Booking / appointment system', options: ['Not needed', 'Required', 'Need discussion'] },
  { name: 'menuManagement', label: 'Menu / catalogue management', options: ['Not needed', 'Required', 'Need discussion'] },
  { name: 'onlineOrdering', label: 'Online ordering', options: ['Not needed', 'Required', 'Need discussion'] },
  { name: 'onlinePayment', label: 'Online payments', options: ['Not needed', 'Required', 'Need discussion'] },
  { name: 'referenceWebsites', label: 'Reference websites / design ideas' },
  { name: 'brandAssets', label: 'Logo, content and photos available?' },
  { name: 'budgetRange', label: 'Budget range / preferred investment' },
  { name: 'targetLaunch', label: 'Preferred launch date', placeholder: 'For example, within 6 weeks' },
  { name: 'additionalRequirements', label: 'Anything else we should know?', multiline: true },
];

export default function RequirementFormPage() {
  const { token } = useParams();
  const query = useReduxQuery('onboarding', fetchRequirementInvite, token);
  const action = useReduxAction('onboarding', submitRequirements);
  const [done, setDone] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => { setDone(null); action.clearError(); }, [token, action.clearError]);
  useEffect(() => {
    if (query.data?.client) reset({ businessName: query.data.client.businessName || '', projectType: query.data.client.projectType || 'Business Website' });
  }, [query.data, reset]);

  async function submit(data) {
    const result = await action.execute({ token, data });
    if (result.ok) setDone(result.data.projectRef);
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-4xl">
    <Logo className="mx-auto mb-8 h-14 w-auto" />
    {query.loading ? <LoadingState /> : done ? <AdminCard title="Requirements received">
      <CheckCircle2 className="mb-4 text-emerald-600" size={36} />
      <p className="text-sm leading-7 text-slate-600">Thank you. Your reference is {done}. The studio will review your requirements and share the agreed scope and payment link separately.</p>
    </AdminCard> : !query.data?.client ? <Alert>{query.error || 'This private link is unavailable.'}</Alert> : <AdminCard title="Let’s plan your project" description={'Hi ' + query.data.client.name + '. Share your business goals and requirements. Reference: ' + query.data.client.projectRef}>
      <form onSubmit={handleSubmit(submit)} className="grid gap-5 md:grid-cols-2">
        <fieldset disabled={action.loading} className="contents">
          {fields.map(field => <FormField key={field.name} label={field.label} as={field.multiline ? 'textarea' : field.options ? 'select' : 'input'} type={field.type || 'text'} placeholder={field.placeholder} className={field.multiline ? 'md:col-span-2' : ''} maxLength={5000} {...register(field.name)}>
            {field.options?.map(option => <option key={option}>{option}</option>)}
          </FormField>)}
          <label className="flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-950 md:col-span-2"><input type="checkbox" className="mt-1" {...register('consent', { required: 'Please confirm your consent.' })} /><span>I confirm these details are for project planning. The final scope, timeline and quotation will be agreed separately.</span></label>
        </fieldset>
        <div className="md:col-span-2"><Alert>{errors.consent?.message || action.error}</Alert></div>
        <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-2"><span className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={16} />This form does not collect payment.</span><AdminButton type="submit" loading={action.loading}>Submit requirements</AdminButton></div>
      </form>
    </AdminCard>}
  </div></main>;
}
