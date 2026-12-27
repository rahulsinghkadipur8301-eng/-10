import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodeBoxProps {
  value: string;
  size?: number;
  label?: string;
}

export const QRCodeBox: React.FC<QRCodeBoxProps> = ({ value, size = 128, label }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      color: {
        dark: '#590C16',
        light: '#FFFDF8',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl skeleton-shimmer border border-[#780A1B]/15"
      />
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <img
        src={dataUrl}
        alt={label || 'QR Code'}
        style={{ width: size, height: size }}
        className="rounded-xl border border-[#780A1B]/20 bg-[#FFFDF8] p-1.5 shadow-sm"
      />
      {label && <span className="text-[11px] text-[#6B4A3A] text-center">{label}</span>}
    </div>
  );
};
