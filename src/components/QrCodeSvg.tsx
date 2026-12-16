import React, { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  label: string;
  className?: string;
}

/**
 * Generates an ISO/IEC 18004 standards-compliant inline SVG QR code synchronously
 * with zero network calls so it scans reliably on phones and works offline on school iPads.
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 168,
  label,
  className = '',
}) => {
  const { pathData, viewBoxSize } = useMemo(() => {
    const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
    const modules = qr.modules;
    const count = modules.size;
    const quietZone = 3;
    const total = count + quietZone * 2;
    let d = '';
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (modules.get(r, c)) {
          d += `M${c + quietZone},${r + quietZone}h1v1h-1z`;
        }
      }
    }
    return { pathData: d, viewBoxSize: total };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
      <path d={pathData} fill="#0B2351" />
    </svg>
  );
};
