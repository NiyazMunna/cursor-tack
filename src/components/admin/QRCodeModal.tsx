import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/shared/Button';

interface QRCodeModalProps {
    clinicName: string;
    url: string;
    onClose: () => void;
}

export const QRCodeModal = ({ clinicName, url, onClose }: QRCodeModalProps) => {
    const handlePrint = () => {
        // Create a print-friendly window
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>QR Code - ${clinicName}</title>
                        <style>
                            body {
                                display: flex;
                                flex-direction: column;
                                justify-content: center;
                                align-items: center;
                                height: 100vh;
                                font-family: sans-serif;
                                text-align: center;
                            }
                            h1 { margin-bottom: 20px; }
                            p { margin-top: 20px; font-size: 18px; color: #555; }
                        </style>
                    </head>
                    <body>
                        <h1>Walk-in Booking: ${clinicName}</h1>
                        ${document.getElementById('qr-code-svg')?.outerHTML || ''}
                        <p>Scan to Book Appointment</p>
                        <script>
                            window.onload = function() { window.print(); }
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 text-center">
                <h3 className="text-xl font-bold mb-2">Walk-in QR Code</h3>
                <p className="text-gray-600 mb-6">Scan to book at {clinicName}</p>

                <div className="flex justify-center mb-6" id="qr-code-container">
                    <div id="qr-code-svg">
                        <QRCodeSVG value={url} size={256} />
                    </div>
                </div>

                <p className="text-xs text-gray-400 mb-6 break-all bg-gray-50 p-2 rounded">
                    {url}
                </p>

                <div className="flex space-x-3">
                    <Button onClick={handlePrint} className="flex-1">
                        Print QR Code
                    </Button>
                    <Button onClick={onClose} variant="outline" className="flex-1">
                        Close
                    </Button>
                </div>
            </div>
        </div>
    );
};
