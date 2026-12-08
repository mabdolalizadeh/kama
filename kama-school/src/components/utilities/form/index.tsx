import { Icon } from '@iconify/react/dist/iconify.js';
import { useState } from 'react';
import { Button } from 'src/components/ui/button';
import { Calendar } from 'src/components/ui/calendar';
import { Checkbox } from 'src/components/ui/checkbox';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from 'src/components/ui/popover';
import { RadioGroup, RadioGroupItem } from 'src/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import { Switch } from 'src/components/ui/switch';
import { Textarea } from 'src/components/ui/textarea';

const Form = () => {
  const [time, setTime] = useState('');
  const [copied, setCopied] = useState(false);
  const [website, setWebsite] = useState('www.tailwind-admin.com');
  const [switch1, setSwitch1] = useState(false);
  const [switch2, setSwitch2] = useState(true);
  const [switch3, setSwitch3] = useState(true);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(undefined);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(website);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };
  return (
    <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
      <div className="flex flex-col gap-6">
        {/* Input‌های ساده */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">Input‌های ساده</h5>
          <div className="mt-6 flex flex-col gap-6">
            {/* Basic Input */}
            <div>
              <Label htmlFor="name">Input</Label>
              <Input id="name" type="text" required className="mt-2" />
            </div>

            {/* Input with placeholder */}
            <div>
              <Label htmlFor="firstname">Input همراه راهنما</Label>
              <Input id="firstname" type="text" placeholder="نام" required className="mt-2" />
            </div>

            {/* Select */}
            <div>
              <Label htmlFor="countries">انتخاب گزینه</Label>
              <Select>
                <SelectTrigger className="mt-2 w-full">
                  <SelectValue placeholder="یک گزینه انتخاب کنید" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us">ایالات متحده</SelectItem>
                  <SelectItem value="ca">کانادا</SelectItem>
                  <SelectItem value="fr">فرانسه</SelectItem>
                  <SelectItem value="de">آلمان</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password">گذرواژه</Label>
              <Input
                id="password"
                type="password"
                placeholder="گذرواژه را وارد کنید"
                required
                className="mt-2"
              />
            </div>

            <div className="flex flex-col gap-3">
              <Label htmlFor="date" className="px-1">
                Date of birth
              </Label>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    id="date"
                    className="w-full justify-between font-normal hover:bg-transparent focus:border-primary"
                  >
                    {date ? date.toLocaleDateString() : 'انتخاب تاریخ'}
                    <Icon icon="solar:calendar-minimalistic-linear" width={18} height={18} />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    captionLayout="dropdown"
                    onSelect={(date) => {
                      setDate(date);
                      setOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Time */}
            <div>
              <Label htmlFor="time">انتخاب زمان</Label>
              <div className="relative mt-2">
                <Input
                  id="time"
                  type="time"
                  min="09:00"
                  max="18:00"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="pe-10 [&::-webkit-calendar-picker-indicator]:hidden"
                />
                <Icon
                  icon="solar:clock-circle-linear"
                  width="18"
                  height="18"
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
                />
              </div>
            </div>

            {/* کارت بانکی Input with Icon */}
            <div>
              <Label htmlFor="card">کارت بانکی</Label>
              <div className="relative mt-2">
                <Icon
                  icon="uim:master-card"
                  width="20"
                  height="20"
                  className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <Input id="card" type="text" placeholder="شماره کارت" className="ps-10" />
              </div>
            </div>
          </div>
        </div>

        {/* Textarea */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">متن چندخطی</h5>
          <div className="mt-6 flex flex-col gap-6">
            <div>
              <Label htmlFor="comment">توضیحات</Label>
              <Textarea id="comment" placeholder="دیدگاه خود را بنویسید..." rows={4} />
            </div>

            <div>
              <Label htmlFor="disabled-comment">توضیحات</Label>
              <Textarea id="disabled-comment" placeholder="غیرchecked" disabled rows={4} />
            </div>

            <div>
              <Label htmlFor="error-comment" className="text-red-600">
                توضیحات
              </Label>
              <Textarea
                id="error-comment"
                placeholder="دیدگاه خود را بنویسید..."
                rows={4}
                className="border-red-600 text-red-600 focus-visible:border-red-600"
              />
            </div>
          </div>
        </div>

        {/* Input Colors */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">Input Colors</h5>
          <div className="mt-6 flex flex-col gap-6">
            <div>
              <Label htmlFor="warning" className="text-warning">
                Warning
              </Label>
              <Input
                id="warning"
                placeholder="Input هشدار"
                variant={'warning'}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="info" className="text-info">
                Info
              </Label>
              <Input id="info" placeholder="Info input" variant={'info'} className="mt-2" />
            </div>
            <div>
              <Label htmlFor="success" className="text-success">
                Success
              </Label>
              <Input
                id="success"
                placeholder="Input موفق"
                variant={'success'}
                className="mt-2"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right side */}
      <div className="flex flex-col gap-6">
        {/* Input Group with Icons */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">Input Group</h5>
          <div className="mt-6 flex flex-col gap-6">
            <div className="relative">
              <Icon
                icon="solar:letter-linear"
                width={18}
                height={18}
                className="absolute start-3 top-1/2 -translate-y-1/2"
              />
              <Input type="email" placeholder="name@example.com" className="ps-10" />
            </div>

            <div className="relative">
              <Icon
                icon="solar:phone-rounded-linear"
                width={18}
                height={18}
                className="absolute start-3 top-1/2 -translate-y-1/2"
              />
              <Input type="tel" placeholder="+1" className="ps-10" />
            </div>

            <div className="relative">
              <Icon
                icon="solar:global-linear"
                width={18}
                height={18}
                className="absolute start-3 top-1/2 -translate-y-1/2"
              />
              <Input type="text" placeholder="www.example.com" className="ps-10" />
            </div>

            <div className="relative">
              <Icon
                icon="solar:link-round-angle-linear"
                width={18}
                height={18}
                className="absolute start-3 top-1/2 -translate-y-1/2"
              />
              <Input type="text" placeholder="www.tailwind-admin.com" className="ps-10" />
            </div>

            {/* کپی input */}
            <div>
              <Label htmlFor="website">نشانی وب</Label>
              <div className="flex gap-2 mt-2">
                <Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
                <button
                  onClick={handleCopy}
                  className="px-3 py-2 text-sm rounded-md border border-ld bg-primary/10 dark:bg-primary/10 text-primary hover:bg-gray-200"
                >
                  {copied ? 'کپی شد' : 'کپی'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* بارگذاری فایل */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">بارگذاری فایل</h5>
          <Input type="file" className="mt-6" />
        </div>

        {/* Checkbox */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">Checkbox</h5>
          <div className="flex gap-6 mt-6">
            <div className="flex items-center gap-2">
              <Checkbox id="default" />
              <Label htmlFor="default">پیش‌فرض</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="checked" defaultChecked />
              <Label htmlFor="checked">checked</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="disabled" disabled />
              <Label htmlFor="disabled">غیرchecked</Label>
            </div>
          </div>
        </div>

        {/* Radio */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">گزینه‌های رادیویی</h5>
          <RadioGroup defaultValue="default" className="mt-6 flex gap-6">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="default" id="default" />
              <Label htmlFor="default">پیش‌فرض</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="selected" id="selected" />
              <Label htmlFor="selected">انتخاب‌شده</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="disabled" id="disabled" disabled />
              <Label htmlFor="disabled">غیرchecked</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Switch */}
        <div className="rounded-xl border border-border md:p-6 p-4">
          <h5 className="card-title">کلید تغییر وضعیت</h5>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-6">
            <div className="flex items-center gap-2">
              <Switch checked={switch1} onCheckedChange={setSwitch1} />
              <Label>checked‌سازی</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={switch2} onCheckedChange={setSwitch2} />
              <Label>checked‌سازی (checked)</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch disabled />
              <Label>غیرchecked</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked disabled />
              <Label>غیرchecked (checked)</Label>
            </div>
            <Switch checked={switch3} onCheckedChange={setSwitch3} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Form;
