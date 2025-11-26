import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { fetchBanks, generateDeepLinkData, type Bank } from "@/apis/bank";
import Select from "react-select";
import { detectOS } from "@/utils/common";

export type PaymentForm = {
  bankId: string;
  accountNo: string;
  template: string;
  amount: number;
  description: string;
  accountName: string;
};

type BankOption = {
  id: number;
  value: string;
  label: string;
  logo: string;
};

const customStyles = {
  control: (provided: any) => ({
    ...provided,
    minHeight: "38px",
    height: "38px",
    borderRadius: "4px",
    padding: "0 6px",
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    height: "38px",
    padding: "0 6px",
  }),
  input: (provided: any) => ({
    ...provided,
    margin: "0px",
    padding: "0px",
  }),
  indicatorsContainer: (provided: any) => ({
    ...provided,
    height: "38px",
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    color: state.isSelected ? "white" : "black",
    backgroundColor: state.isSelected
      ? "#007bff"
      : state.isFocused
      ? "#e6f0ff"
      : "white",
    cursor: "pointer",
  }),
  singleValue: (provided: any) => ({
    ...provided,
    color: "black",
  }),
};

const PaymentFormComponent: React.FC = () => {
  const { control, register, handleSubmit } = useForm<PaymentForm>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [qrImage, setQRImage] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [os, setOs] = useState<string | null>("");
  const [bankOptions, setBankOptions] = useState<BankOption[]>([
    {
      id: 0,
      value: "---",
      label: "",
      logo: "",
    },
  ]);
  const [deeplinkData, setDeeplinkData] = useState({
    deeplink: "",
    logo: "",
    appName: "",
  });

  const onSubmit = async (data: PaymentForm) => {
    try {
      const image = generateQuickLink(data);
      console.log("image: ", image);
      setQRImage(image);

      const currentOs = detectOS();
      setOs(currentOs);

      if (os) {
        const deeplinkData = await generateDeepLinkData(os, data.bankId, data);
        setDeeplinkData(deeplinkData);
      }
    } catch (error) {
      console.error(error);
      alert("Có lỗi khi tạo QR");
    }
  };

  const generateQuickLink = (data: PaymentForm) => {
    const { accountName, accountNo, amount, bankId, description, template } =
      data;
    const quickLinkBaseUrl = process.env.BUN_PUBLIC_VIETQR_QUICKLINK_URL;
    const quickLink = `${quickLinkBaseUrl}/image/${bankId}-${accountNo}-${template}.png?amount=${amount}&addInfo=${description}&accountName=${accountName}`;

    return quickLink;
  };

  const formatCurrency = (num: string) => {
    if (!num) return "";
    const number = parseInt(num.replace(/\D/g, ""), 10);
    if (isNaN(number)) return "";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(number);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setAmount(formatCurrency(raw));
  };

  useEffect(() => {
    setIsLoading(true);
    fetchBanks()
      .then((data) => {
        const banks: BankOption[] = data.map((bank) => ({
          id: bank.id,
          value: bank.bin,
          logo: bank.logo,
          label: bank.shortName,
        }));
        setBankOptions(banks);
        setIsLoading(false);
      })
      .catch((err) => prompt(err));
  }, []);

  return (
    <>
      {isLoading ? (
        <span>Loading...</span>
      ) : (
        <div className="container grid grid-cols-2">
          <form onSubmit={handleSubmit(onSubmit)} className="form">
            <div className="formElement">
              <label>Ngân hàng</label>
              {bankOptions && (
                <Controller
                  name="bankId"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <Select
                      // {...field}
                      options={bankOptions}
                      value={
                        bankOptions.find((opt) => opt.value === field.value) ||
                        null
                      }
                      onChange={(val) => field.onChange(val?.value)}
                      formatOptionLabel={(option: BankOption) => {
                        const isMomo = option.label === "MoMo";
                        return (
                          <div
                            style={{ display: "flex", alignItems: "center" }}
                          >
                            <img
                              src={option.logo}
                              alt={option.label}
                              style={{
                                width: 60,
                                height: isMomo ? 60 : 24,
                                marginRight: 8,
                              }}
                            />
                            <span>{option.label}</span>
                          </div>
                        );
                      }}
                      styles={customStyles}
                    />
                  )}
                />
              )}
            </div>

            <div className="formElement">
              <label>Số tài khoản</label>
              <input {...register("accountNo")} required />
            </div>

            <div className="formElement">
              <label>Tên khách hàng</label>
              <input {...register("accountName")} required />
            </div>

            <div className="formElement">
              <label>Số tiền</label>
              <input
                type="number"
                {...register("amount")}
                onChange={handleChange}
                required
              />
              <div></div>
              <span>{amount || "0 ₫"}</span>
            </div>

            <div className="formElement">
              <label>Nội dung chuyển khoản</label>
              <textarea
                {...register("description")}
                required
                style={{ height: "50px" }}
              />
            </div>

            <div>
              <label>Template QR</label>
              <div>
                <input
                  type="radio"
                  id="template"
                  {...register("template", { required: true })}
                  name="payment"
                  value="compact"
                />
                <label htmlFor="credit">
                  QR kèm logo VietQR, Napas, ngân hàng
                </label>
              </div>

              <div>
                <input
                  type="radio"
                  id="template"
                  {...register("template", { required: true })}
                  name="payment"
                  value="compact2"
                />
                <label htmlFor="paypal">
                  Mã QR, các logo, thông tin chuyển khoản
                </label>
              </div>

              <div>
                <input
                  type="radio"
                  id="template"
                  {...register("template", { required: true })}
                  name="payment"
                  value="qr_only"
                />
                <label htmlFor="bank">Chỉ QR đơn giản</label>
              </div>

              <div>
                <input
                  type="radio"
                  id="template"
                  name="payment"
                  value="print"
                />
                <label htmlFor="bank">
                  Mã QR, các logo và đầy đủ thông tin chuyển khoản
                </label>
              </div>
            </div>

            <div className="submitButton">
              <button type="submit">Tạo QR</button>
            </div>
          </form>

          <div className="qrWrapper">
            <div className="mockQr">
              {qrImage ? (
                <div>
                  <img width={400} height={400} src={qrImage} alt="" />
                  {deeplinkData.deeplink && (
                    <a href={deeplinkData.deeplink}>Mở app ngân hàng</a>
                  )}
                  {deeplinkData.logo && <img src={deeplinkData.logo} />}
                </div>
              ) : (
                <h3>QR thanh toán</h3>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PaymentFormComponent;
