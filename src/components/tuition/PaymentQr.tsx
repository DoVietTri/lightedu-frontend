import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function PaymentQr({ payload }: { payload: string }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let ignore = false;
    QRCode.toDataURL(payload, { width: 240, margin: 2 }).then((url) => {
      if (!ignore) setSrc(url);
    });
    return () => {
      ignore = true;
    };
  }, [payload]);

  return src ? (
    <img
      src={src}
      alt="Mã VietQR thanh toán học phí"
      width={200}
      height={200}
      className="mx-auto"
    />
  ) : null;
}
