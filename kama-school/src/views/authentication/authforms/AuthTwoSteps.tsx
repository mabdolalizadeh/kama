import { Label } from 'src/components/ui/label';
import { Input } from 'src/components/ui/input';
import { Button } from 'src/components/ui/button';

const AuthTwoSteps = () => {
  return (
    <>
      <form className="mt-6">
        <div className="mb-4">
          <div className="mb-2 block">
            <Label>کد امنیتی شش‌رقمی را وارد کنید</Label>
          </div>
          <div className="flex gap-3.5">
            <Input type="text" className="text-center" />
            <Input type="text" className="text-center" />
            <Input type="text" className="text-center" />
            <Input type="text" className="text-center" />
            <Input type="text" className="text-center" />
            <Input type="text" className="text-center" />
          </div>
        </div>
        <Button className="w-full">تأیید حساب کاربری</Button>
      </form>
    </>
  );
};

export default AuthTwoSteps;
