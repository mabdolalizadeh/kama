import userImg from '../../../assets/images/profile/user-1.jpg';
import supportImg from '../../../assets/images/dashboard/customer-support-img.png';

const ProfileWelcome = () => {
  return (
    <div className="relative flex items-center justify-between bg-lightsecondary rounded-lg p-6">
      <div className="flex items-center gap-3">
        <div>
          <img src={userImg} alt="نماینده مدرسه" width={50} height={50} className="rounded-full" />
        </div>
        <div className="flex flex-col gap-0.5">
          <h5 className="card-title">خوش آمدید، محمد رضایی 👋</h5>
          <p className="text-muted-foreground">گزارش و وضعیت دبیرستان مهر را دنبال کنید</p>
        </div>
      </div>

      {/* Support Image */}
      <div className="hidden sm:block absolute end-8 bottom-0">
        <img src={supportImg} alt="پشتیبانی کاما" width={145} height={95} />
      </div>
    </div>
  );
};

export default ProfileWelcome;
