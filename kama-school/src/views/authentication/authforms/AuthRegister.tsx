import { Button } from "src/components/ui/button";
import { Input } from "src/components/ui/input";
import { Label } from "src/components/ui/label";


const AuthRegister = () => {
  return (
    <>
      <form className="mt-6">
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="name" className="font-semibold" >نام و نام خانوادگی</Label>
          </div>
          <Input
            id="name"
            type="text"
          />
        </div>
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="emadd" className="font-semibold">رایانامه</Label>
          </div>
          <Input
            id="emadd"
            type="text"
          />
        </div>
        <div className="mb-6">
          <div className="mb-2 block">
            <Label htmlFor="userpwd" className="font-semibold">گذرواژه</Label>
          </div>
          <Input
            id="userpwd"
            type="password"
          />
        </div>
        <Button className="w-full">ثبت‌نام</Button>
      </form>
    </>
  )
}

export default AuthRegister
