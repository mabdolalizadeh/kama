






import Logo from "src/assets/images/logos/dark-logo.svg";
import Logowhite from "src/assets/images/logos/light-logo.svg";


const FullLogo = () => {
  return (


    <>
      {/* Dark Logo   */}
      <img src={Logo} alt="نشان کاما" className="block dark:hidden " />
      {/* Light Logo  */}
      <img src={Logowhite} alt="نشان کاما" className="hidden dark:block " />
    </>
  );
};

export default FullLogo;
