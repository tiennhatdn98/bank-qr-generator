import type { PaymentForm } from "@/components/BankQRGenerator";
import axios from "axios";

const baseUrl = process.env.BUN_PUBLIC_VIETQR_API_URL;

export type Bank = {
  id: number;
  name: string;
  code: string;
  bin: string;
  shortName: string;
  logo: string;
  transferSupported: number;
  lookupSupported: number;
  support: number;
  isTransfer: number;
  swift_code: string;
};

export type AppDeepLink = {
  appId: string;
  appLogo: string;
  appName: string;
  bankName: string;
  monthlyInstall: number;
  deeplink: string;
  autofill: number;
};

export const fetchBanks = async () => {
  const { data } = await axios.get(`${baseUrl}/banks`);
  return data.data as Bank[];
};

export const fetchBankDeepLinks = async (os: string) => {
  const { data } = await axios.get(
    `${baseUrl}/${os.toLowerCase()}-app-deeplinks`
  );
  const deepLinksData = data.data as AppDeepLink[];
  console.log(deepLinksData);

  return deepLinksData;
};

export const generateDeepLinkData = async (
  os: string,
  bankCode: string,
  data: PaymentForm
) => {
  if (!["iOS", "Android"].includes(os)) {
    return {
      deeplink: "",
      logo: "",
      appName: "",
    };
  }

  const deepLinksData = await fetchBankDeepLinks(os);

  const bank = deepLinksData.find(
    (data) => data.appId === bankCode.toLowerCase()
  );
  if (!bank) {
    return {
      deeplink: "",
      logo: "",
      appName: "",
    };
  }

  const deeplink = `${bank.deeplink}&ba=${data.accountNo}@${data.bankId}&am=${data.amount}&tn=${data.description}&bn=${data.accountName}`;
  console.log("deeplink: ", deeplink);

  return {
    deeplink,
    logo: bank.appLogo,
    appName: bank.appName,
  };
};
