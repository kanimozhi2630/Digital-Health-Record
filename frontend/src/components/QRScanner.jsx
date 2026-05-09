import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const QRScanner = ({ onScanSuccess }) => {
  const scannerRef = useRef(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    const onSuccess = (decodedText) => {
      try {
        const data = JSON.parse(decodedText);
        if (data.workerId) {
          onScanSuccess(data.workerId);
        } else {
          alert('Invalid QR Code format: Missing Worker ID');
        }
      } catch (e) {
        // If not JSON, try treating whole text as workerId
        onScanSuccess(decodedText);
      }
      scanner.clear();
    };

    const onError = (err) => {
      // console.warn(err);
    };

    scanner.render(onSuccess, onError);

    return () => {
      scanner.clear().catch(error => console.error("Failed to clear scanner", error));
    };
  }, [onScanSuccess]);

  return (
    <div className="w-full max-w-md mx-auto">
      <div id="reader" className="overflow-hidden rounded-2xl border-2 border-primary"></div>
      <p className="text-center text-sm text-gray-500 mt-4">Point your camera at a patient's HealthDoc QR code</p>
    </div>
  );
};

export default QRScanner;
