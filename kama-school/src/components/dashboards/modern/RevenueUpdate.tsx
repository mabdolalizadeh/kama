import { useState } from 'react';
import CardBox from '../../shared/CardBox';
import { lazy, Suspense } from 'react';
import Skeleton from 'react-loading-skeleton';
const Chart = lazy(() => import('react-apexcharts'));
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import type { ApexAxisChartSeries, ApexOptions } from 'apexcharts';

const RevenueUpdate = () => {
  const [selectedMonth, setSelectedMonth] = useState('سال ۱۴۰۴');

  // Strongly typed chart data
  interface MonthlyChartData {
    series: ApexAxisChartSeries;
    xaxis: ApexOptions['xaxis'];
  }

  const chartDataByMonth: Record<string, MonthlyChartData> = {
    'سال ۱۴۰۴': {
      series: [
        {
          name: 'بازدید پروفایل',
          data: [1500, 2700, 2200, 3000, 1500, 1000, 1400, 2400, 1900, 2300, 1400, 1100],
        },
        {
          name: 'بازدید کاربران واردشده',
          data: [-1800, -1100, -2500, -1500, -600, -1800, -1200, -2300, -1900, -2300, -1200, -2500],
        },
      ],
      xaxis: {
        categories: [
          'فروردین',
          'اردیبهشت',
          'خرداد',
          'تیر',
          'مرداد',
          'شهریور',
          'مهر',
          'آبان',
          'آذر',
          'دی',
          'بهمن',
          'اسفند',
        ],
      },
    },
    'سال ۱۴۰۳': {
      series: [
        {
          name: 'بازدید پروفایل',
          data: [2000, 2500, 2800, 3000, 2000, 1500, 2300, 1500, 1000, 1400, 2400, 1900],
        },
        {
          name: 'بازدید کاربران واردشده',
          data: [-1200, -1500, -2000, -1000, -800, -1300, -1500, -600, -1800, -1200, -2300, -1900],
        },
      ],
      xaxis: {
        categories: [
          'فروردین',
          'اردیبهشت',
          'خرداد',
          'تیر',
          'مرداد',
          'شهریور',
          'مهر',
          'آبان',
          'آذر',
          'دی',
          'بهمن',
          'اسفند',
        ],
      },
    },
    'سال ۱۴۰۲': {
      series: [
        {
          name: 'بازدید پروفایل',
          data: [1800, 2200, 2600, 3000, 1700, 1200, 2000, 2500, 2800, 1800, 2000, 1500],
        },
        {
          name: 'بازدید کاربران واردشده',
          data: [-1500, -1300, -2200, -1200, -700, -1600, -1200, -1500, -2000, -1000, -800, -1300],
        },
      ],
      xaxis: {
        categories: [
          'فروردین',
          'اردیبهشت',
          'خرداد',
          'تیر',
          'مرداد',
          'شهریور',
          'مهر',
          'آبان',
          'آذر',
          'دی',
          'بهمن',
          'اسفند',
        ],
      },
    },
  };

  const baseChartOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      type: 'bar' as const,
      fontFamily: 'inherit',
      foreColor: '#7C8FAC',
      height: 310,
      stacked: true,
      width: '100%',
      offsetX: 20,
    },
    colors: ['var(--color-primary)', 'var(--color-secondary)'],
    plotOptions: {
      bar: {
        horizontal: false,
        barHeight: '60%',
        columnWidth: '20%',
        borderRadius: 6,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'all',
      },
    },
    dataLabels: { enabled: false },
    legend: { show: false, horizontalAlign: 'right' },
    grid: {
      borderColor: 'rgba(0,0,0,0.1)',
      strokeDashArray: 3,
    },
    yaxis: {
      min: -3000,
      max: 3000,
      tickAmount: 6,
      labels: {
        formatter: (val: number) => {
          return new Intl.NumberFormat('fa-IR').format(val);
        },
      },
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val: number) => {
          return new Intl.NumberFormat('fa-IR').format(val);
        },
      },
    },
  };

  const ChartData: ApexOptions = {
    ...baseChartOptions,
    xaxis: {
      ...chartDataByMonth[selectedMonth].xaxis,
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
  };

  return (
    <>
      <CardBox className="pb-0 h-full w-full">
        <div className="sm:flex items-center justify-between mb-6">
          <div>
            <h5 className="card-title">آمار بازدید مدرسه</h5>
            <p className="text-sm text-muted-foreground font-normal">
              روند بازدید پروفایل مدرسه
            </p>
          </div>
          <div className="sm:mt-0 mt-4">
            <Select
              value={selectedMonth}
              onValueChange={(val) => setSelectedMonth(val as keyof typeof chartDataByMonth)}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="انتخاب سال" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="سال ۱۴۰۴">سال ۱۴۰۴</SelectItem>
                <SelectItem value="سال ۱۴۰۳">سال ۱۴۰۳</SelectItem>
                <SelectItem value="سال ۱۴۰۲">سال ۱۴۰۲</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Suspense fallback={<Skeleton height={316} />}><Chart
          options={ChartData}
          series={chartDataByMonth[selectedMonth].series}
          type="bar"
          height="316px"
          width={'100%'}
        /></Suspense>
      </CardBox>
    </>
  );
};
export { RevenueUpdate };
