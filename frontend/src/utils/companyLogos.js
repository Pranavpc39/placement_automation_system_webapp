import Amazon from "../assets/company_logo/amazon.svg";
import BNY from "../assets/company_logo/bny.svg";
import Google from "../assets/company_logo/google.svg";
import Intuit from "../assets/company_logo/intuit.svg";
import Nvidia from "../assets/company_logo/nvidia.svg";
import Phonepe from "../assets/company_logo/phonepe.svg";
import UBS from "../assets/company_logo/ubs.svg";
import Microsoft from "../assets/company_logo/microsoft.svg";
import Adobe from "../assets/company_logo/adobe.svg";
import Abott from "../assets/company_logo/Abbott.svg";
import Apple from "../assets/company_logo/Apple.svg";
import Facebook from "../assets/company_logo/Facebook.svg";
import Infosys from "../assets/company_logo/Infosys.svg";
import Intel from "../assets/company_logo/Intel.svg";
import Larsen from "../assets/company_logo/Larsen & Toubro.svg";
import Netflix from "../assets/company_logo/Netflix.svg";
import PaloAlto from "../assets/company_logo/Palo Alto Networks.svg";
import Philips from "../assets/company_logo/Philips.svg";
import Qualcomm from "../assets/company_logo/Qualcomm.svg";
import Tesla from "../assets/company_logo/Tesla.svg";
import Twitter from "../assets/company_logo/Twitter.svg";
import DefaultJobSvg from "../assets/company_logo/job.svg";
import getHostName from "../config/getHostName";

const LOGOS = {
  "amazon": Amazon,
  "bny mellon": BNY,
  "google": Google,
  "intuit": Intuit,
  "nvidia": Nvidia,
  "phonepe": Phonepe,
  "ubs": UBS,
  "microsoft": Microsoft,
  "adobe": Adobe,
  "abott": Abott,
  "apple": Apple,
  "facebook": Facebook,
  "infosys": Infosys,
  "intel": Intel,
  "larsen & toubro": Larsen,
  "netflix": Netflix,
  "palo alto networks": PaloAlto,
  "philips": Philips,
  "qualcomm": Qualcomm,
  "tesla": Tesla,
  "twitter": Twitter,
};

// Takes a company (or just its name). A logo an admin uploaded comes first;
// otherwise the logos bundled with the app are matched by company name
export default function getCompanyLogo(company = "") {
  if (company && typeof company === "object") {
    if (typeof company.logo === "string" && company.logo.startsWith("/api/")) {
      return getHostName() + company.logo;
    }
    company = company.name || "";
  }
  return LOGOS[String(company).trim().toLowerCase()] || DefaultJobSvg;
}
