import { env } from "@/lib/env";
import { SettingsManager } from "@/components/admin/settings-manager";
import { getSettings } from "@/server/services/settings.service";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ajustes · Panel" };

export default async function AdminSettingsPage() {
  const settings = await getSettings(true);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Ajustes</h1>
        <p className="mt-1 text-slate-600">Políticas de reserva, integraciones y registro de notificaciones.</p>
      </div>
      <SettingsManager
        tz={settings.timezone}
        initialSettings={{
          name: settings.name,
          timezone: settings.timezone,
          currency: settings.currency,
          slotStepMinutes: settings.slotStepMinutes,
          minBookingNoticeMinutes: settings.minBookingNoticeMinutes,
          cancellationNoticeMinutes: settings.cancellationNoticeMinutes,
          reminderHoursBefore: settings.reminderHoursBefore,
          autoConfirmBookings: settings.autoConfirmBookings,
        }}
        runtime={{
          paymentsMode: env.paymentsMode,
          notificationsMode: env.notificationsMode,
          appUrl: env.appUrl,
          stripeConfigured: Boolean(env.stripeSecretKey),
          resendConfigured: Boolean(env.resendApiKey),
        }}
      />
    </div>
  );
}
