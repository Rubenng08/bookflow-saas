import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Estudio Vitalis · Reserva tu cita online",
    template: "%s · Estudio Vitalis",
  },
  description:
    "Reserva citas de fisioterapia y masajes en Estudio Vitalis en menos de un minuto: elige servicio, profesional y hora. Pagos con señal online y recordatorios automáticos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
