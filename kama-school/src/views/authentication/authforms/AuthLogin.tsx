import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from 'src/components/ui/button';
import { Checkbox } from 'src/components/ui/checkbox';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { useAuth } from 'src/context/auth-context';

const AuthLogin = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      await signIn(String(data.get('identifier') ?? ''), String(data.get('password') ?? ''));
      navigate('/', { replace: true });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ورود ناموفق بود.');
    } finally { setLoading(false); }
  };
  return (
    <>
      <form className="mt-6" onSubmit={submit}>
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="username">ایمیل یا شماره همراه</Label>
          </div>
          <Input id="username" name="identifier" type="text" autoComplete="username" required />
        </div>
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="userpwd">گذرواژه</Label>
          </div>
          <Input id="userpwd" name="password" type="password" autoComplete="current-password" required />
        </div>
        <div className="flex justify-between my-5">
          <div className="flex items-center gap-2">
            <Checkbox id="accept" className="checkbox" />
            <Label htmlFor="accept" className="opacity-90 font-normal cursor-pointer">
              این دستگاه را به خاطر بسپار
            </Label>
          </div>
          <Link to={'/auth/reset-password'} className="text-primary text-sm font-medium">
            گذرواژه را فراموش کرده‌اید؟
          </Link>
        </div>
        {error && <p role="alert" className="mb-3 text-sm text-error">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>{loading ? 'در حال ورود…' : 'ورود'}</Button>
      </form>
    </>
  );
};

export default AuthLogin;
