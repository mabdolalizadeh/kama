
import { Button } from "src/components/ui/button";
import ErrorImg from "/src/assets/images/backgrounds/errorimg.svg";
import { Link } from "react-router";

const Error = () => (
  <>
    <div className="h-screen flex items-center justify-center bg-white dark:bg-dark">
      <div className="text-center">
        <img src={ErrorImg} alt="خطا" className="mb-4" width={500} />
        <h1 className="text-ld text-4xl mb-6">صفحه پیدا نشد</h1>
        <h6 className="text-xl text-ld">
          This page you are looking for could not be found.
        </h6>
        <Button
          variant={"default"}
          className="w-fit mt-6 mx-auto rounded-md"
        >
          <Link to={"/"}>بازگشت به داشبورد</Link>
        </Button>
      </div>
    </div>
  </>
);

export default Error;
