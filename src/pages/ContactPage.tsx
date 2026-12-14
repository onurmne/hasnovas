import React, { useState } from 'react';
import { CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/Button';

export const ContactPage: React.FC = () => {
  const { t, currentUser, submitSupportTicket, addToast } = useApp();
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [category, setCategory] = useState('Payments');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError(t.auth.errors.requiredName);
      return;
    }
    if (!email.includes('@')) {
      setError(t.auth.errors.requiredEmail);
      return;
    }
    if (subject.trim().length < 4 || message.trim().length < 10) {
      setError('Please enter a subject and message (minimum 10 characters).');
      return;
    }
    const ticket = submitSupportTicket({ name, email, subject, category, message });
    setCreatedTicketId(ticket.id);
    setSubject('');
    setMessage('');
    addToast({ type: 'success', title: `${t.support.ticketSubmitted} ${ticket.id}` });
  };

  return (
    <div className="py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080F1D]">
            {t.support.contactTitle}
          </h1>
          <p className="mt-3 text-base text-slate-600">{t.support.contactSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 rounded-xl bg-white border border-slate-200 p-6 sm:p-8">
            {createdTicketId ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#22C55E] mx-auto" />
                <h2 className="text-xl font-bold text-[#080F1D]">
                  {t.support.ticketSubmitted}{' '}
                  <span className="font-mono text-[#1677FF]">{createdTicketId}</span>
                </h2>
                <Button variant="outline" onClick={() => setCreatedTicketId(null)}>
                  {t.common.submit}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700" role="alert">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                      {t.auth.fullNameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                      {t.auth.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-category" className="block text-sm font-medium text-slate-700 mb-1.5">
                      {t.support.categoryLabel}
                    </label>
                    <select
                      id="contact-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#1677FF] focus:outline-none"
                    >
                      <option value="Payments">USDT TRC20 Payments</option>
                      <option value="Contracts">Scrypt Contracts</option>
                      <option value="Security">Account Security</option>
                      <option value="Technical">Cluster & Worker Telemetry</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
                      {t.support.subjectLabel}
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 mb-1.5">
                    {t.support.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none"
                  />
                </div>

                <Button type="submit" variant="primary" size="lg">
                  {t.common.submit}
                </Button>
              </form>
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-xl bg-[#080F1D] text-white p-6 space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#20D6C5]" />
                <div>
                  <p className="text-xs text-[#8292A8]">Treasury & Operations</p>
                  <p className="text-sm font-mono">support@hashnova.io</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#1677FF]" />
                <div>
                  <p className="text-xs text-[#8292A8]">Response SLA</p>
                  <p className="text-sm font-semibold">Under 4 Hours (24/7)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
