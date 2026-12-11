import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from 'src/components/ui/button';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { Textarea } from 'src/components/ui/textarea';
import CardBox from 'src/components/shared/CardBox';
import BreadcrumbComp from 'src/layouts/full/shared/breadcrumb/BreadcrumbComp';
import { getSchool, saveSchool } from 'src/api/schools/school-api';
import { useAuth } from 'src/context/auth-context';

export default function SchoolFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id || !session) return;
    void getSchool(session.accessToken, id).then((school) => {
      for (const [key, value] of Object.entries({
        name: school.name, slug: school.slug, description: school.description ?? '', address: school.address ?? '',
        schoolType: school.schoolType, gender: school.gender, districtId: school.districtId ?? '',
        latitude: school.coordinates?.latitude ?? '', longitude: school.coordinates?.longitude ?? '',
        tuitionMin: school.tuitionMin ?? '', tuitionMax: school.tuitionMax ?? '',
      })) {
        const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${key}"]`);
        if (field) field.value = String(value);
      }
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'دریافت اطلاعات مدرسه ناموفق بود.'))
      .finally(() => setLoading(false));
  }, [id, session]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setSaving(true); setError('');
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name) ?? '').trim();
    try {
      await saveSchool(session.accessToken, {
        name: value('name'), slug: value('slug'), description: value('description'), address: value('address'),
        schoolType: value('schoolType') as 'public' | 'private' | 'semi_private', gender: value('gender') as 'boys' | 'girls' | 'mixed', districtId: value('districtId'),
        coordinates: { latitude: Number(value('latitude')), longitude: Number(value('longitude')) },
        ...(value('tuitionMin') ? { tuitionMin: Number(value('tuitionMin')) } : {}),
        ...(value('tuitionMax') ? { tuitionMax: Number(value('tuitionMax')) } : {}),
      }, id);
      navigate('/admin/schools');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ذخیره اطلاعات مدرسه ناموفق بود.');
    } finally { setSaving(false); }
  }

  return <div dir="rtl" className="space-y-6">
    <BreadcrumbComp title={id ? 'ویرایش مدرسه' : 'افزودن مدرسه'} items={[{ title: 'مدیریت مدارس', to: '/admin/schools' }, { title: id ? 'ویرایش مدرسه' : 'افزودن مدرسه' }]} />
    <CardBox className="p-6">
      <form className="space-y-5" onSubmit={submit}>
        {error && <p role="alert" className="rounded-lg border border-lighterror bg-lighterror p-4 text-sm text-error">{error}</p>}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="نام مدرسه" name="name" required />
          <Field label="شناسه لاتین (Slug)" name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
          <Field label="شناسه منطقه (UUID)" name="districtId" required />
          <Field label="نشانی" name="address" required minLength={5} />
          <Field label="عرض جغرافیایی" name="latitude" type="number" required min="-90" max="90" step="any" />
          <Field label="طول جغرافیایی" name="longitude" type="number" required min="-180" max="180" step="any" />
          <Field label="حداقل شهریه (تومان)" name="tuitionMin" type="number" min="0" />
          <Field label="حداکثر شهریه (تومان)" name="tuitionMax" type="number" min="0" />
          <div className="space-y-2"><Label htmlFor="schoolType">نوع مدرسه</Label><select id="schoolType" name="schoolType" required className="h-10 w-full rounded-md border border-border bg-background px-3"><option value="public">دولتی</option><option value="private">غیردولتی</option><option value="semi_private">نیمه‌دولتی</option></select></div>
          <div className="space-y-2"><Label htmlFor="gender">جنسیت</Label><select id="gender" name="gender" required className="h-10 w-full rounded-md border border-border bg-background px-3"><option value="mixed">مختلط</option><option value="boys">پسرانه</option><option value="girls">دخترانه</option></select></div>
        </div>
        <div className="space-y-2"><Label htmlFor="description">معرفی مدرسه</Label><Textarea id="description" name="description" maxLength={5000} /></div>
        <p className="text-xs text-muted-foreground">شناسه منطقه باید از مدیر سامانه دریافت شود؛ فهرست مناطق هنوز از API قابل دریافت نیست.</p>
        <div className="flex gap-2"><Button type="submit" disabled={saving || loading}>{saving ? 'در حال ذخیره…' : 'ذخیره'}</Button><Button asChild variant="outline"><Link to="/admin/schools">انصراف</Link></Button></div>
      </form>
    </CardBox>
  </div>;
}

function Field({ label, name, type = 'text', ...props }: { label: string; name: string; type?: string; [key: string]: unknown }) {
  return <div className="space-y-2"><Label htmlFor={name}>{label}</Label><Input id={name} name={name} type={type} {...props} /></div>;
}
