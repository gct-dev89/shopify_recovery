'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface EmailTemplate {
  id: string;
  templateType: string;
  subject: string;
  body: string;
  isActive: boolean;
}

interface Store {
  automationEnabled: boolean;
  shopifyShop: string | null;
}

export default function SettingsPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [templatesRes, automationRes] = await Promise.all([
        fetch('/api/settings/templates'),
        fetch('/api/settings/automation'),
      ]);

      if (templatesRes.status === 401 || automationRes.status === 401) {
        router.push('/dashboard');
        return;
      }

      const templatesData = await templatesRes.json();
      const automationData = await automationRes.json();
      
      setStore(automationData.store || { automationEnabled: true, shopifyShop: null });
      setTemplates(templatesData.templates || []);

      // Initialize default templates if none exist
      if (templatesData.templates.length === 0) {
        const defaultTemplates: EmailTemplate[] = [
          {
            id: '',
            templateType: 'failed_payment',
            subject: 'Complete Your Payment - Order {{orderId}}',
            body: '<p>Hi,</p><p>We noticed your payment for order {{orderId}} could not be processed. Please complete your payment to receive your order.</p><p>Thank you!</p>',
            isActive: true,
          },
          {
            id: '',
            templateType: 'abandoned_checkout',
            subject: 'Complete Your Purchase',
            body: '<p>Hi,</p><p>You left items in your cart! Complete your purchase here: <a href="{{checkoutUrl}}">{{checkoutUrl}}</a></p><p>Thank you!</p>',
            isActive: true,
          },
        ];
        setTemplates(defaultTemplates);
      }
    } catch (err) {
      setError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateSave = async (template: EmailTemplate) => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings/templates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template),
      });

      if (!res.ok) {
        throw new Error('Failed to save template');
      }

      const data = await res.json();
      setTemplates((prev) =>
        prev.map((t) => (t.templateType === template.templateType ? data.template : t))
      );
    } catch (err) {
      setError('Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  const handleAutomationToggle = async (enabled: boolean) => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings/automation', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ automationEnabled: enabled }),
      });

      if (!res.ok) {
        throw new Error('Failed to update automation');
      }

      const data = await res.json();
      setStore(data.store);
    } catch (err) {
      setError('Failed to update automation');
    } finally {
      setSaving(false);
    }
  };

  const handleConnectShopify = () => {
    const shop = prompt('Enter your Shopify store domain (e.g., mystore.myshopify.com):');
    if (shop) {
      window.location.href = `/api/shopify/connect?shop=${encodeURIComponent(shop)}`;
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="text-xl font-semibold">
                Shopify Recovery
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Dashboard
              </Link>
              <button
                onClick={handleLogout}
                className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="bg-white shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Shopify Connection
              </h3>
              <button
                onClick={handleConnectShopify}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
              >
                Connect Shopify Store
              </button>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg mb-6">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                Automation Settings
              </h3>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="automation"
                  checked={store?.automationEnabled ?? true}
                  onChange={(e) => handleAutomationToggle(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="automation" className="ml-2 block text-sm text-gray-900">
                  Enable automatic recovery emails
                </label>
              </div>
            </div>
          </div>

          {templates.map((template) => (
            <div key={template.templateType} className="bg-white shadow rounded-lg mb-6">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  {template.templateType === 'failed_payment'
                    ? 'Failed Payment Email Template'
                    : 'Abandoned Checkout Email Template'}
                </h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={template.subject}
                    onChange={(e) =>
                      setTemplates((prev) =>
                        prev.map((t) =>
                          t.templateType === template.templateType
                            ? { ...t, subject: e.target.value }
                            : t
                        )
                      )
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Body (HTML)
                  </label>
                  <textarea
                    value={template.body}
                    onChange={(e) =>
                      setTemplates((prev) =>
                        prev.map((t) =>
                          t.templateType === template.templateType
                            ? { ...t, body: e.target.value }
                            : t
                        )
                      )
                    }
                    rows={8}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm"
                  />
                </div>

                <div className="mb-4">
                  <input
                    type="checkbox"
                    id={`active-${template.templateType}`}
                    checked={template.isActive}
                    onChange={(e) =>
                      setTemplates((prev) =>
                        prev.map((t) =>
                          t.templateType === template.templateType
                            ? { ...t, isActive: e.target.checked }
                            : t
                        )
                      )
                    }
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor={`active-${template.templateType}`}
                    className="ml-2 block text-sm text-gray-900"
                  >
                    Active
                  </label>
                </div>

                <button
                  onClick={() => handleTemplateSave(template)}
                  disabled={saving}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Template'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

