import {
  updateGeneralSettings,
  updateEcommerceSettings,
  updateSecuritySettings,
  updateNotificationSettings,
  updateBackupSettings,
  clearCache,
  backupDatabase,
  runDiagnostics,
  resetToDefaults,
  importSettings,
} from '../../lib/actions/settings-action';

interface SystemSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  defaultCurrency: string;
  taxRate: number;
  shippingCost: number;
  freeShippingThreshold: number;
  emailNotifications: boolean;
  smsNotifications: boolean;
  orderNotifications: boolean;
  stockAlerts: boolean;
  backupFrequency: string;
  sessionTimeout: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  requireSpecialChars: boolean;
  enableTwoFactor: boolean;
  enableSocialLogin: boolean;
  enableGuestCheckout: boolean;
  enableReviews: boolean;
  enableWishlist: boolean;
  enableCompareProducts: boolean;
  defaultLanguage: string;
  timezone: string;
  dateFormat: string;
  numberFormat: string;
}

interface SettingsManagementProps {
  settings: SystemSettings;
  currentUser: any;
  showModal?: string;
  success?: string;
  error?: string;
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25';

function ToggleSwitch({
  id,
  name,
  defaultChecked,
  label,
  description,
  boldLabel = false,
}: {
  id: string;
  name: string;
  defaultChecked: boolean;
  label: string;
  description?: string;
  boldLabel?: boolean;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 select-none">
      <span className="relative mt-0.5 inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          id={id}
          name={name}
          defaultChecked={defaultChecked}
          className="peer sr-only"
        />
        <span className="h-5 w-9 rounded-full bg-slate-300 transition peer-checked:bg-berryfy-primary peer-focus-visible:ring-2 peer-focus-visible:ring-berryfy-primary/40 after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow-xs after:transition-all after:content-[''] peer-checked:after:translate-x-4"></span>
      </span>
      <span className="text-sm text-slate-700">
        <span className={boldLabel ? 'font-semibold text-slate-900' : 'font-medium'}>
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs text-slate-500">{description}</span>
        )}
      </span>
    </label>
  );
}

export default function SettingsManagement({
  settings,
  currentUser,
  showModal,
  success,
  error,
}: SettingsManagementProps) {
  const formatDate = (date: Date) => {
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-gear mr-2 text-berryfy-primary"></i>
            System Settings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure and manage your Berryfy e-commerce platform settings
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group">
          <a
            href="/admin/settings/export"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-3.5 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-download mr-1.5"></i>
            Export
          </a>
          <a
            href="/admin/settings?modal=import"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <i className="bi bi-upload mr-1.5"></i>
            Import
          </a>
          <a
            href="/admin/settings?modal=reset"
            className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-3.5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-600 hover:text-white"
          >
            <i className="bi bi-arrow-clockwise mr-1.5"></i>
            Reset
          </a>
        </div>
      </div>

      {/* Feedback Alerts */}
      {success && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <i className="bi bi-check-circle shrink-0"></i>
            <span>{decodeURIComponent(success)}</span>
          </div>
          <a
            href="/admin/settings"
            aria-label="Close"
            className="shrink-0 rounded p-1 text-emerald-700 opacity-70 transition hover:bg-emerald-100 hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {error && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <i className="bi bi-exclamation-triangle shrink-0"></i>
            <span>{decodeURIComponent(error)}</span>
          </div>
          <a
            href="/admin/settings"
            aria-label="Close"
            className="shrink-0 rounded p-1 text-red-700 opacity-70 transition hover:bg-red-100 hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* General Settings */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="berryfy-gradient px-5 py-4 text-white">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-gear-fill mr-2"></i>
                General Settings
              </h5>
            </div>
            <div className="p-5">
              <form action={updateGeneralSettings} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="siteName"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Site Name *
                    </label>
                    <input
                      type="text"
                      className={inputClass}
                      id="siteName"
                      name="siteName"
                      defaultValue={settings.siteName}
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contactEmail"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Contact Email *
                    </label>
                    <input
                      type="email"
                      className={inputClass}
                      id="contactEmail"
                      name="contactEmail"
                      defaultValue={settings.contactEmail}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="siteDescription"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Site Description
                  </label>
                  <textarea
                    className={inputClass}
                    id="siteDescription"
                    name="siteDescription"
                    rows={3}
                    defaultValue={settings.siteDescription}
                  ></textarea>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="defaultCurrency"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Default Currency
                    </label>
                    <select
                      className={inputClass}
                      id="defaultCurrency"
                      name="defaultCurrency"
                      defaultValue={settings.defaultCurrency}
                    >
                      <option value="USD">USD - US Dollar</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="GBP">GBP - British Pound</option>
                      <option value="CAD">CAD - Canadian Dollar</option>
                      <option value="AUD">AUD - Australian Dollar</option>
                      <option value="JPY">JPY - Japanese Yen</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="taxRate"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Tax Rate (%)
                    </label>
                    <input
                      type="number"
                      className={inputClass}
                      id="taxRate"
                      name="taxRate"
                      step="0.1"
                      min="0"
                      max="100"
                      defaultValue={settings.taxRate}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="defaultLanguage"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Default Language
                    </label>
                    <select
                      className={inputClass}
                      id="defaultLanguage"
                      name="defaultLanguage"
                      defaultValue={settings.defaultLanguage}
                    >
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                      <option value="it">Italian</option>
                      <option value="pt">Portuguese</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="timezone"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Timezone
                    </label>
                    <select
                      className={inputClass}
                      id="timezone"
                      name="timezone"
                      defaultValue={settings.timezone}
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Europe/Paris">Paris</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="dateFormat"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Date Format
                    </label>
                    <select
                      className={inputClass}
                      id="dateFormat"
                      name="dateFormat"
                      defaultValue={settings.dateFormat}
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="numberFormat"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Number Format
                    </label>
                    <select
                      className={inputClass}
                      id="numberFormat"
                      name="numberFormat"
                      defaultValue={settings.numberFormat}
                    >
                      <option value="en-US">1,234.56 (US)</option>
                      <option value="de-DE">1.234,56 (German)</option>
                      <option value="fr-FR">1 234,56 (French)</option>
                      <option value="en-IN">1,23,456.78 (Indian)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
                  >
                    <i className="bi bi-save mr-1.5"></i>
                    Save General Settings
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* E-commerce Settings */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-emerald-600 px-5 py-4 text-white">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-shop mr-2"></i>
                E-commerce Settings
              </h5>
            </div>
            <div className="p-5">
              <form action={updateEcommerceSettings} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="shippingCost"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Standard Shipping Cost
                    </label>
                    <div className="flex overflow-hidden rounded-lg border border-slate-300 shadow-xs focus-within:border-berryfy-primary focus-within:ring-2 focus-within:ring-berryfy-primary/25">
                      <span className="flex items-center border-r border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
                        $
                      </span>
                      <input
                        type="number"
                        className="block w-full bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none"
                        id="shippingCost"
                        name="shippingCost"
                        step="0.01"
                        min="0"
                        defaultValue={settings.shippingCost}
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="freeShippingThreshold"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Free Shipping Threshold
                    </label>
                    <div className="flex overflow-hidden rounded-lg border border-slate-300 shadow-xs focus-within:border-berryfy-primary focus-within:ring-2 focus-within:ring-berryfy-primary/25">
                      <span className="flex items-center border-r border-slate-300 bg-slate-50 px-3 text-sm text-slate-500">
                        $
                      </span>
                      <input
                        type="number"
                        className="block w-full bg-white px-3.5 py-2 text-sm text-slate-900 focus:outline-none"
                        id="freeShippingThreshold"
                        name="freeShippingThreshold"
                        step="0.01"
                        min="0"
                        defaultValue={settings.freeShippingThreshold}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <span className="mb-2.5 block text-sm font-medium text-slate-700">
                    E-commerce Features
                  </span>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <ToggleSwitch
                      id="enableGuestCheckout"
                      name="enableGuestCheckout"
                      defaultChecked={settings.enableGuestCheckout}
                      label="Enable Guest Checkout"
                    />
                    <ToggleSwitch
                      id="enableWishlist"
                      name="enableWishlist"
                      defaultChecked={settings.enableWishlist}
                      label="Enable Wishlist"
                    />
                    <ToggleSwitch
                      id="enableReviews"
                      name="enableReviews"
                      defaultChecked={settings.enableReviews}
                      label="Enable Product Reviews"
                    />
                    <ToggleSwitch
                      id="enableCompareProducts"
                      name="enableCompareProducts"
                      defaultChecked={settings.enableCompareProducts}
                      label="Enable Product Compare"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                  >
                    <i className="bi bi-save mr-1.5"></i>
                    Save E-commerce Settings
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Security & Access Settings */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-amber-400 px-5 py-4 text-slate-900">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-shield-lock mr-2"></i>
                Security &amp; Access Settings
              </h5>
            </div>
            <div className="p-5">
              <form action={updateSecuritySettings} className="space-y-4">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <ToggleSwitch
                      id="maintenanceMode"
                      name="maintenanceMode"
                      defaultChecked={settings.maintenanceMode}
                      label="Maintenance Mode"
                      description="When enabled, the site will display a maintenance message to visitors"
                      boldLabel
                    />
                    <ToggleSwitch
                      id="allowRegistrations"
                      name="allowRegistrations"
                      defaultChecked={settings.allowRegistrations}
                      label="Allow New Registrations"
                      description="Allow new users to register accounts on the website"
                      boldLabel
                    />
                    <ToggleSwitch
                      id="enableTwoFactor"
                      name="enableTwoFactor"
                      defaultChecked={settings.enableTwoFactor}
                      label="Enable Two-Factor Authentication"
                      description="Require 2FA for admin users"
                      boldLabel
                    />
                    <ToggleSwitch
                      id="enableSocialLogin"
                      name="enableSocialLogin"
                      defaultChecked={settings.enableSocialLogin}
                      label="Enable Social Login"
                      description="Allow login with Google, Facebook, etc."
                      boldLabel
                    />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="sessionTimeout"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Session Timeout (minutes)
                      </label>
                      <input
                        type="number"
                        className={inputClass}
                        id="sessionTimeout"
                        name="sessionTimeout"
                        min="5"
                        max="480"
                        defaultValue={settings.sessionTimeout}
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Between 5 and 480 minutes
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="maxLoginAttempts"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Max Login Attempts
                      </label>
                      <input
                        type="number"
                        className={inputClass}
                        id="maxLoginAttempts"
                        name="maxLoginAttempts"
                        min="3"
                        max="10"
                        defaultValue={settings.maxLoginAttempts}
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Between 3 and 10 attempts
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="passwordMinLength"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Password Minimum Length
                      </label>
                      <input
                        type="number"
                        className={inputClass}
                        id="passwordMinLength"
                        name="passwordMinLength"
                        min="6"
                        max="20"
                        defaultValue={settings.passwordMinLength}
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Between 6 and 20 characters
                      </p>
                    </div>

                    <ToggleSwitch
                      id="requireSpecialChars"
                      name="requireSpecialChars"
                      defaultChecked={settings.requireSpecialChars}
                      label="Require Special Characters in Passwords"
                      boldLabel
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-amber-500"
                  >
                    <i className="bi bi-save mr-1.5"></i>
                    Save Security Settings
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-sky-600 px-5 py-4 text-white">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-bell mr-2"></i>
                Notification Settings
              </h5>
            </div>
            <div className="p-5">
              <form action={updateNotificationSettings} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-4">
                    <ToggleSwitch
                      id="emailNotifications"
                      name="emailNotifications"
                      defaultChecked={settings.emailNotifications}
                      label="Email Notifications"
                      description="Send general notifications via email"
                      boldLabel
                    />
                    <ToggleSwitch
                      id="orderNotifications"
                      name="orderNotifications"
                      defaultChecked={settings.orderNotifications}
                      label="Order Notifications"
                      description="Notify about new orders and status updates"
                      boldLabel
                    />
                  </div>
                  <div className="space-y-4">
                    <ToggleSwitch
                      id="smsNotifications"
                      name="smsNotifications"
                      defaultChecked={settings.smsNotifications}
                      label="SMS Notifications"
                      description="Send important notifications via SMS"
                      boldLabel
                    />
                    <ToggleSwitch
                      id="stockAlerts"
                      name="stockAlerts"
                      defaultChecked={settings.stockAlerts}
                      label="Stock Alerts"
                      description="Notify when product stock is low"
                      boldLabel
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700"
                  >
                    <i className="bi bi-save mr-1.5"></i>
                    Save Notification Settings
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Backup Settings */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-slate-600 px-5 py-4 text-white">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-hdd mr-2"></i>
                Backup Settings
              </h5>
            </div>
            <div className="p-5">
              <form action={updateBackupSettings} className="space-y-4">
                <div>
                  <label
                    htmlFor="backupFrequency"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Automatic Backup Frequency
                  </label>
                  <select
                    className={inputClass}
                    id="backupFrequency"
                    name="backupFrequency"
                    defaultValue={settings.backupFrequency}
                  >
                    <option value="manual">Manual Only</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                  <p className="mt-1 text-xs text-slate-500">
                    Automatic backups are performed at 2:00 AM server time
                  </p>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                  >
                    <i className="bi bi-save mr-1.5"></i>
                    Save Backup Settings
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6 lg:col-span-4">
          {/* System Information */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-slate-900 px-5 py-4 text-white">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-info-circle mr-2"></i>
                System Information
              </h5>
            </div>
            <div className="space-y-3.5 p-5 text-sm">
              <div>
                <div className="text-xs text-slate-500">Version</div>
                <div className="font-semibold text-slate-900">Berryfy v1.0.0</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Last Updated</div>
                <div className="font-semibold text-slate-900">
                  {formatDate(new Date())}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Environment</div>
                <div className="mt-0.5">
                  <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    Production
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Database Status</div>
                <div className="font-semibold text-emerald-600">
                  <i className="bi bi-check-circle mr-1"></i>
                  Connected
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Cache Status</div>
                <div className="font-semibold text-emerald-600">
                  <i className="bi bi-check-circle mr-1"></i>
                  Active
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Current User</div>
                <div className="font-semibold text-slate-900">{currentUser.email}</div>
              </div>
            </div>
          </div>

          {/* System Tools */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-red-600 px-5 py-4 text-white">
              <h5 className="flex items-center text-base font-semibold">
                <i className="bi bi-tools mr-2"></i>
                System Tools
              </h5>
            </div>
            <div className="p-5">
              <div className="grid grid-cols-1 gap-2.5">
                <form action={clearCache}>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                  >
                    <i className="bi bi-arrow-clockwise mr-2"></i>
                    Clear Cache
                  </button>
                </form>

                <form action={backupDatabase}>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-500 hover:text-white"
                  >
                    <i className="bi bi-download mr-2"></i>
                    Backup Database
                  </button>
                </form>

                <a
                  href="/admin/settings?modal=logs"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-600 hover:text-white"
                >
                  <i className="bi bi-file-text mr-2"></i>
                  View System Logs
                </a>

                <form action={runDiagnostics}>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-600 hover:text-white"
                  >
                    <i className="bi bi-exclamation-triangle mr-2"></i>
                    System Diagnostics
                  </button>
                </form>
              </div>

              <hr className="my-4 border-slate-200" />

              <div className="text-center">
                <span className="block text-xs text-slate-500">Last backup:</span>
                <div className="mt-0.5 text-sm font-semibold text-slate-800">
                  Not available
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showModal === 'reset' && <ResetSettingsOverlay />}
      {showModal === 'import' && <ImportSettingsOverlay />}
      {showModal === 'logs' && <SystemLogsOverlay />}
    </div>
  );
}

function ResetSettingsOverlay() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-exclamation-triangle mr-2 text-red-600"></i>
            Reset Settings to Defaults
          </h5>
          <a
            href="/admin/settings"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 px-6 py-5 text-sm text-slate-700">
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
            <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0"></i>
            <span>
              <strong>Warning!</strong> This action will reset ALL settings to their
              default values.
            </span>
          </div>

          <p>Are you sure you want to proceed? This action cannot be undone.</p>

          <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sky-800">
            <div className="flex items-center gap-2 font-semibold">
              <i className="bi bi-info-circle"></i>
              <span>What will be reset:</span>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              <li>General settings (site name, currency, etc.)</li>
              <li>E-commerce settings (shipping, features)</li>
              <li>Security settings (login attempts, passwords)</li>
              <li>Notification preferences</li>
              <li>Backup frequency</li>
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/settings"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </a>
          <form action={resetToDefaults} className="inline">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              <i className="bi bi-arrow-clockwise mr-1.5"></i>
              Reset to Defaults
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ImportSettingsOverlay() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-upload mr-2 text-berryfy-primary"></i>
            Import Settings
          </h5>
          <a
            href="/admin/settings"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={importSettings}>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="settingsFile"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Settings File
              </label>
              <input
                type="file"
                className="block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-700 file:mr-3 file:border-0 file:bg-slate-100 file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
                id="settingsFile"
                name="settingsFile"
                accept=".json"
                required
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Upload a JSON file containing settings configuration. Only valid settings
                files are accepted.
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <i className="bi bi-exclamation-triangle mt-0.5 shrink-0 text-amber-600"></i>
              <span>
                <strong>Note:</strong> Importing settings will overwrite existing
                configuration. Make sure to backup current settings first.
              </span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/settings"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-upload mr-1.5"></i>
              Import Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SystemLogsOverlay() {
  const sampleLogs = [
    {
      timestamp: '2024-01-15 10:30:25',
      level: 'INFO',
      message: 'User admin@Berryfy.com logged in successfully',
      category: 'Authentication',
    },
    {
      timestamp: '2024-01-15 10:28:15',
      level: 'INFO',
      message: 'Settings updated: General Settings',
      category: 'Settings',
    },
    {
      timestamp: '2024-01-15 10:25:42',
      level: 'INFO',
      message: 'Database backup completed successfully',
      category: 'Backup',
    },
    {
      timestamp: '2024-01-15 10:20:18',
      level: 'WARNING',
      message: 'Failed login attempt for user: test@example.com',
      category: 'Security',
    },
    {
      timestamp: '2024-01-15 10:15:33',
      level: 'INFO',
      message: 'Cache cleared successfully',
      category: 'System',
    },
    {
      timestamp: '2024-01-15 10:10:07',
      level: 'ERROR',
      message: 'Product image upload failed: Invalid file format',
      category: 'Upload',
    },
    {
      timestamp: '2024-01-15 10:05:22',
      level: 'INFO',
      message: 'New order received: #ORD-001234',
      category: 'Orders',
    },
    {
      timestamp: '2024-01-15 10:00:14',
      level: 'INFO',
      message: 'Automatic backup scheduled for 02:00 AM',
      category: 'Backup',
    },
  ];

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'ERROR':
        return 'bg-red-100 text-red-800';
      case 'WARNING':
        return 'bg-amber-100 text-amber-800';
      case 'INFO':
        return 'bg-sky-100 text-sky-800';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-4xl rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-file-text mr-2 text-berryfy-primary"></i>
            System Logs
          </h5>
          <a
            href="/admin/settings"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="px-6 py-5">
          <div className="max-h-[400px] overflow-x-auto overflow-y-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 bg-slate-900 text-xs font-semibold tracking-wider text-white uppercase">
                <tr>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Level</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sampleLogs.map((log, index) => (
                  <tr key={index} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-slate-600">
                      {log.timestamp}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getLevelBadge(
                          log.level
                        )}`}
                      >
                        {log.level}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {log.category}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/settings"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </a>
          <button
            type="button"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-download mr-1.5"></i>
            Download Full Logs
          </button>
        </div>
      </div>
    </div>
  );
}
