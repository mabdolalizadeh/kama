import { Link } from 'react-router';
import { Button } from 'src/components/ui/button';
import { Checkbox } from 'src/components/ui/checkbox';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';

const AuthLogin = () => {
  return (
    <>
      <form className="mt-6">
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="username">نام کاربری</Label>
          </div>
          <Input id="username" type="text" />
        </div>
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="userpwd">گذرواژه</Label>
          </div>
          <Input id="userpwd" type="password" />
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
        <Button asChild className="w-full">
          <Link to="/">ورود</Link>
        </Button>
      </form>
    </>
  );
};

export default AuthLogin;
