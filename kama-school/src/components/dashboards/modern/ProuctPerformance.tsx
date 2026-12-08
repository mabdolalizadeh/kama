
import CardBox from "src/components/shared/CardBox"
import { Badge } from "src/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "src/components/ui/table"

export const ProductPerformance = () => {
  const PerformersData = [
    { key:'r1', username:'مریم کریمی', designation:'۲ ساعت پیش', project:'محیط آموزشی بسیار خوب و کادر دلسوزی دارند.', priority:'۵ از ۵', bgcolor:'bg-success text-white', budget:'پاسخ' },
    { key:'r2', username:'علی محمدی', designation:'دیروز', project:'امکانات مدرسه مناسب است و ارتباط خوبی با خانواده‌ها دارند.', priority:'۴ از ۵', bgcolor:'bg-primary text-white', budget:'پاسخ' },
    { key:'r3', username:'سارا رضایی', designation:'۳ روز پیش', project:'فضای امن و برنامه‌های آموزشی متنوعی فراهم شده است.', priority:'۵ از ۵', bgcolor:'bg-success text-white', budget:'پاسخ' },
  ]
  return (
    <CardBox>
      <div id="product" className="mb-6">
        <div>
          <h5 className="card-title">آخرین نظرات کاربران</h5>
          <p className="text-sm text-muted-foreground font-normal">بازخوردهای ثبت‌شده برای مدرسه شما</p>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="-m-1.5 overflow-x-auto">
          <div className="p-1.5 min-w-full inline-block align-middle">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-sm font-semibold">ردیف</TableHead>
                    <TableHead className="text-sm font-semibold">کاربر</TableHead>
                    <TableHead className="text-sm font-semibold">متن نظر</TableHead>
                    <TableHead className="text-sm font-semibold">امتیاز</TableHead>
                    <TableHead className="text-sm font-semibold">اقدام</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {PerformersData.map((item, index) => (
                    <TableRow key={item.key} className="border-b border-border">
                      <TableCell>
                        <p className="text-muted-foreground font-medium text-sm">{index + 1}</p>
                      </TableCell>

                      <TableCell className="ps-0 min-w-[200px]">
                        <div>
                          <h6 className="text-sm font-semibold mb-1">{item.username}</h6>
                          <p className="text-xs font-medium text-muted-foreground">{item.designation}</p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium text-sm text-muted-foreground">
                          {item.project}
                        </p>
                      </TableCell>

                      <TableCell>
                        <Badge
                          className={`text-[13px] px-3 rounded-full justify-center py-0.5 ${item.bgcolor}`}
                        >
                          {item.priority}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <p className="text-[15px] font-medium text-muted-foreground">
                          {item.budget}
                        </p>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </div>
    </CardBox>

  )
}