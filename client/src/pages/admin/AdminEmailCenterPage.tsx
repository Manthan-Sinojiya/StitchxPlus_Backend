import { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  History,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Users,
  User,
  FileText,
} from 'lucide-react';
import { Button, Input, Card, useToast, Loader } from '../../components/ui';
import { adminService } from '../../services/adminService';

const EMAIL_TEMPLATES = [
  {
    id: 'custom',
    name: 'Custom Blank Message',
    subject: 'Important Update from Stitchx Plus LLC',
    message:
      'Dear Client,\n\nWe are pleased to share an update regarding our bespoke tailoring services.\n\nWarm regards,\nThe Master Tailors at Stitchx Plus LLC',
  },
  {
    id: 'announcement',
    name: 'Exclusive Seasonal Collection Announcement',
    subject: 'Introducing Our Exclusive Autumn / Winter Bespoke Fabric Mill Selection',
    message:
      'Dear Valued Client,\n\nOur master tailors have just received an exclusive allotment of Dormeuil and Loro Piana worsted wools and cashmere flannels.\n\nAs a priority client, you are cordially invited to schedule an appointment with your private concierge tailor or browse our latest digital collection.\n\nWarm regards,\nStitchx Plus LLC',
  },
  {
    id: 'tailoring_update',
    name: 'Bespoke Fitting & Tailoring Progress Update',
    subject: 'An Update on Your Custom Hand-Tailored Garment',
    message:
      'Dear Client,\n\nYour bespoke pattern has completed drafting and master cutting in our atelier. Our artisans have begun hand-stitching your selected horn buttons, canvas interlinings, and pick-stitched lapels.\n\nYou can track the exact milestone progress of your order in your customer dashboard.\n\nSincerely,\nMaster Tailoring Team • Stitchx Plus LLC',
  },
  {
    id: 'measurement_reminder',
    name: 'Bespoke Measurement Profile Verification',
    subject: 'Finalizing Your Sartorial Measurement Specifications',
    message:
      'Dear Client,\n\nTo ensure your next custom suit or bespoke shirt fits with zero compromise, our master tailors recommend reviewing your digital measurement profile.\n\nIf you have recently had professional alterations or prefer an updated fit (Slim, Regular, or Relaxed drape), please update your profile in your account.\n\nRespectfully,\nStitchx Plus Sartorial Concierge',
  },
];

export function AdminEmailCenterPage() {
  const [activeTab, setActiveTab] = useState<'compose' | 'logs'>('compose');
  const [recipientType, setRecipientType] = useState<'single' | 'ALL_CUSTOMERS' | 'RECENT_BUYERS'>(
    'single',
  );
  const [targetEmail, setTargetEmail] = useState('');
  const [subject, setSubject] = useState(EMAIL_TEMPLATES[0].subject);
  const [message, setMessage] = useState(EMAIL_TEMPLATES[0].message);
  const [selectedTemplateId, setSelectedTemplateId] = useState('custom');
  const [sending, setSending] = useState(false);

  // Email Logs
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const { toast } = useToast();

  const fetchLogs = async () => {
    try {
      setLoadingLogs(true);
      const data = await adminService.getEmailLogs(50);
      setLogs(data);
    } catch (_err) {
      toast('error', 'Error', 'Failed to fetch email dispatch history.');
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'logs') {
      fetchLogs();
    }
  }, [activeTab]);

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const tmpl = EMAIL_TEMPLATES.find((t) => t.id === templateId);
    if (tmpl) {
      setSubject(tmpl.subject);
      setMessage(tmpl.message);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    if (recipientType === 'single' && !targetEmail.trim()) {
      toast('error', 'Recipient Required', 'Please enter a recipient email address.');
      return;
    }

    if (!subject.trim()) {
      toast('error', 'Subject Required', 'Please enter an email subject.');
      return;
    }

    if (!message.trim()) {
      toast('error', 'Message Required', 'Please provide email message content.');
      return;
    }

    try {
      setSending(true);
      const payload = {
        to: recipientType === 'single' ? targetEmail.trim() : undefined,
        broadcastTo: recipientType !== 'single' ? recipientType : undefined,
        subject: subject.trim(),
        message: message.trim(),
        templateType: selectedTemplateId,
      };

      const result = await adminService.sendAdminEmail(payload);
      toast(
        'success',
        'Email Dispatched',
        `Successfully sent to ${result?.sent || 1} recipient(s).`,
      );

      if (recipientType === 'single') {
        setTargetEmail('');
      }
    } catch (err: any) {
      toast('error', 'Dispatch Failed', err.message || 'Failed to dispatch email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Mail className="w-6 h-6 text-amber-600" />
            Email Notification Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dispatch bespoke notifications, customer updates, and promotional announcements through
            the integrated SMTP gateway.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => setActiveTab('compose')}
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'compose'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-amber-600" />
            Compose & Dispatch
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-3.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'logs'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="w-3.5 h-3.5 text-amber-600" />
            Sent Logs & History
          </button>
        </div>
      </div>

      {activeTab === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Form (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSendEmail} className="space-y-5">
              {/* Recipient Audience Card */}
              <Card className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-600" />
                  Target Audience / Recipient
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRecipientType('single')}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      recipientType === 'single'
                        ? 'border-amber-600 bg-amber-50/50 text-amber-950 font-semibold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <User className="w-4 h-4 text-amber-700 mb-1" />
                    <div>Direct Customer</div>
                    <div className="text-[10px] text-slate-500 font-normal">
                      Single email address
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRecipientType('ALL_CUSTOMERS')}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      recipientType === 'ALL_CUSTOMERS'
                        ? 'border-amber-600 bg-amber-50/50 text-amber-950 font-semibold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <Users className="w-4 h-4 text-amber-700 mb-1" />
                    <div>All Customers</div>
                    <div className="text-[10px] text-slate-500 font-normal">
                      Broadcast to all clients
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRecipientType('RECENT_BUYERS')}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      recipientType === 'RECENT_BUYERS'
                        ? 'border-amber-600 bg-amber-50/50 text-amber-950 font-semibold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-700 mb-1" />
                    <div>Recent Buyers</div>
                    <div className="text-[10px] text-slate-500 font-normal">
                      Active order customers
                    </div>
                  </button>
                </div>

                {recipientType === 'single' && (
                  <div className="pt-1">
                    <Input
                      label="Customer Email Address *"
                      type="email"
                      placeholder="e.g. client@example.com"
                      value={targetEmail}
                      onChange={(e) => setTargetEmail(e.target.value)}
                      required
                    />
                  </div>
                )}
              </Card>

              {/* Message Content Card */}
              <Card className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-600" />
                    Message Composer
                  </h3>

                  {/* Pre-built template selector */}
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">Preset:</span>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => handleTemplateChange(e.target.value)}
                      className="border border-slate-200 rounded-lg px-2.5 py-1 text-xs bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    >
                      {EMAIL_TEMPLATES.map((tmpl) => (
                        <option key={tmpl.id} value={tmpl.id}>
                          {tmpl.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Input
                  label="Subject Line *"
                  placeholder="e.g. Bespoke Garment Fitting Confirmation"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Message Body (Text with line breaks) *
                  </label>
                  <textarea
                    rows={8}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full text-xs font-sans p-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-800"
                    placeholder="Type your message to the client here..."
                    required
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    variant="gold"
                    isLoading={sending}
                    leftIcon={<Send className="w-4 h-4" />}
                    className="px-6"
                  >
                    Dispatch Email
                  </Button>
                </div>
              </Card>
            </form>
          </div>

          {/* Right Live Preview Box (5 cols) */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-24">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span className="font-semibold uppercase tracking-wider">
                Live Customer Inbox Preview
              </span>
              <span className="text-[11px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">
                HTML TEMPLATE
              </span>
            </div>

            <div className="border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden text-xs">
              {/* Fake Email Client Top Bar */}
              <div className="bg-slate-100 p-3 border-b border-slate-200 space-y-1 text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">From:</span>
                  <span>Stitchx Plus LLC &lt;orders@stitchxplus.com&gt;</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">To:</span>
                  <span className="font-mono">
                    {recipientType === 'single'
                      ? targetEmail || 'client@example.com'
                      : recipientType === 'ALL_CUSTOMERS'
                        ? '[All Registered Customers]'
                        : '[Recent Buyers]'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">Subject:</span>
                  <span className="font-semibold text-slate-900">
                    {subject || 'Untitled Message'}
                  </span>
                </div>
              </div>

              {/* Rendered Email Body Preview */}
              <div className="bg-white">
                <div className="bg-slate-900 py-4 px-6 text-center text-white">
                  <h4 className="font-serif tracking-widest uppercase font-bold text-sm text-gold-400">
                    Stitchx Plus LLC
                  </h4>
                  <p className="text-[9px] tracking-widest text-slate-400 uppercase mt-0.5">
                    Haute Horlogerie & Bespoke Tailoring
                  </p>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="font-bold text-sm text-slate-900">{subject}</h3>
                  <div className="text-slate-700 leading-relaxed whitespace-pre-line text-xs font-sans">
                    {message}
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-100 text-center text-[10px] text-slate-500 space-y-1">
                  <p>
                    Stitchx Plus LLC • 104 Elegance Tower, Fashion Avenue • Surat, Gujarat, India
                  </p>
                  <p>Need assistance? Contact support@stitchxplus.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <Card className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Email Dispatch Audit Trail</h3>
              <p className="text-xs text-slate-500">
                Record of all outgoing customer and order emails
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchLogs}
              isLoading={loadingLogs}
              leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Refresh
            </Button>
          </div>

          {loadingLogs ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2">
              <Loader size="md" />
              <span className="text-xs text-slate-500">Loading email logs...</span>
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No email logs found yet. Sent messages will be logged here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px] font-bold tracking-wider bg-slate-50/50">
                    <th className="py-3 px-3">Recipient</th>
                    <th className="py-3 px-3">Subject</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3">Date & Time</th>
                    <th className="py-3 px-3">Sent By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log: any) => (
                    <tr key={log._id || log.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-3 font-mono font-medium text-slate-900">
                        {log.recipient}
                      </td>
                      <td className="py-3 px-3 text-slate-800 font-medium max-w-xs truncate">
                        {log.subject}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-100 text-slate-700">
                          {log.templateType || 'transactional'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        {log.status === 'SENT' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" />
                            Sent
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-full"
                            title={log.error}
                          >
                            <AlertCircle className="w-3 h-3" />
                            Failed
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        {new Date(log.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{log.sentBy || 'system'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
