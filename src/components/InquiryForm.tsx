import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, MessageSquare, CheckCircle, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

interface InquiryFormProps {
  onSuccess: () => void;
}

export default function InquiryForm({ onSuccess }: InquiryFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('General Inquiry');
  
  // Real-time error state
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  
  // Submission Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Categories list
  const categories = [
    { value: 'General Inquiry', label: 'General Inquiry / Hello', desc: 'Ask about the foundation & updates' },
    { value: 'Mentorship Program', label: 'Join as a Mentee / Mentor', desc: 'Get tech training, advice, or counsel' },
    { value: 'Become a Volunteer', label: 'Support & Volunteering', desc: 'Contribute core coding, tutoring, or event skills' },
    { value: 'Sponsorship/Partnership', label: 'Sponsorship / Partnerships', desc: 'Collaborate or fund educational paths' }
  ];

  // Client Side validation
  const validateForm = () => {
    const tempErrors: { name?: string; email?: string; message?: string } = {};
    let isValid = true;

    if (!name.trim()) {
      tempErrors.name = "Name is required.";
      isValid = false;
    }

    if (!email.trim()) {
      tempErrors.email = "Email is required.";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      tempErrors.email = "Please enter a valid email address.";
      isValid = false;
    }

    if (!message.trim()) {
      tempErrors.message = "Message cannot be empty.";
      isValid = false;
    } else if (message.trim().length < 5) {
      tempErrors.message = "Please write a slightly longer message (min 5 characters).";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message, category })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setIsSubmitted(true);
        onSuccess(); // Trigger statistics refresh or parent actions if needed
      } else {
        setSubmitError(result.error || 'Something went wrong. Please check your data.');
      }
    } catch (err) {
      setSubmitError('Failed to connect to the server. Please try again later.');
      console.error('Submission error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setCategory('General Inquiry');
    setErrors({});
    setIsSubmitted(false);
    setSubmitError('');
  };

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-slate-100 bg-white p-6 shadow-xl shadow-rose-200/40 md:p-8">
      <AnimatePresence mode="wait">
        {!isSubmitted ? (
          <motion.div
            key="contact-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-slate-800">
                Connect with us
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Are you looking to break into tech, sponsor a student, or learn more? Drop us a note!
              </p>
            </div>

            {submitError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-600">
                ⚠️ {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Category selector */}
              <div>
                <label className="block text-xs font-medium text-slate-600 uppercase tracking-wider mb-2">
                  Select Program Pathway
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCategory(cat.value)}
                      className={`relative flex flex-col rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer ${
                        category === cat.value
                          ? 'border-rose-500 bg-rose-50/45 ring-1 ring-rose-500'
                          : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50/90'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-700">{cat.label}</span>
                      <span className="mt-0.5 text-[10px] text-slate-400 font-medium">{cat.desc}</span>
                      {category === cat.value && (
                        <div className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500">
                          <span className="block h-1.5 w-1.5 rounded-full bg-white"></span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name Field */}
              <div>
                <label htmlFor="name-input" className="block text-xs font-medium text-slate-600 uppercase tracking-wider mb-1">
                  Your Full Name
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="name-input"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
                    }}
                    placeholder="E.g., Ada Lovelace"
                    className={`block w-full rounded-xl border bg-slate-50/50 py-2.5 pr-3 pl-10 text-sm transition-all focus:border-rose-400 focus:bg-white focus:ring-3 focus:ring-rose-100 focus:outline-none ${
                      errors.name ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-100'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{errors.name}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email-input" className="block text-xs font-medium text-slate-600 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    id="email-input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
                    }}
                    placeholder="E.g., ada@shecan.org"
                    className={`block w-full rounded-xl border bg-slate-50/50 py-2.5 pr-3 pl-10 text-sm transition-all focus:border-rose-400 focus:bg-white focus:ring-3 focus:ring-rose-100 focus:outline-none ${
                      errors.email ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-100'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{errors.email}</p>
                )}
              </div>

              {/* Message Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="message-input" className="block text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Your Story or Request
                  </label>
                  <span className={`text-[10px] font-mono ${message.length > 400 ? 'text-amber-500' : 'text-slate-400'}`}>
                    {message.length} / 500
                  </span>
                </div>
                <div className="relative font-sans">
                  <div className="pointer-events-none absolute top-3 left-0 flex items-center pl-3">
                    <MessageSquare className="h-4 w-4 text-slate-400" />
                  </div>
                  <textarea
                    id="message-input"
                    value={message}
                    onChange={(e) => {
                      if (e.target.value.length <= 500) {
                        setMessage(e.target.value);
                        if (errors.message) setErrors(prev => ({ ...prev, message: undefined }));
                      }
                    }}
                    rows={4}
                    placeholder="Briefly tell us how you would like to participate..."
                    className={`block w-full rounded-xl border bg-slate-50/50 py-2.5 pr-3 pl-10 text-sm transition-all focus:border-rose-400 focus:bg-white focus:ring-3 focus:ring-rose-100 focus:outline-none ${
                      errors.message ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-100'
                    }`}
                  />
                </div>
                {errors.message && (
                  <p className="mt-1 text-xs text-red-500 font-medium">{errors.message}</p>
                )}
              </div>

              {/* Helpful Disclaimer */}
              <div className="flex items-start gap-2 rounded-xl bg-violet-50/50 p-3 border border-violet-100/45">
                <ShieldCheck className="h-4.5 w-4.5 text-violet-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-violet-700 leading-relaxed font-medium">
                  We care about your privacy. Your information is securely registered, validated, and processed internally within She Can databases.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-rose-200 transition-all duration-200 cursor-pointer active:scale-98 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <span>Submit Request</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="success-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center justify-center py-6 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-150 text-emerald-600 shadow-md animate-bounce">
              <CheckCircle className="h-10 w-10 text-emerald-500" />
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold text-slate-800">
              Form Submitted Successfully
            </h2>
            <p className="mt-2 text-sm text-slate-500 max-w-sm">
              Thank you, <span className="font-bold text-slate-700">{name}</span>! Your request for she-can program <span className="font-semibold text-rose-500">{category}</span> has been securely stored in our backend dashboard.
            </p>

            <div className="mt-6 w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-left space-y-2">
              <div className="font-mono text-[10px] text-slate-400 uppercase tracking-wide">Submission Receipt</div>
              <div className="grid grid-cols-3 gap-1 text-xs">
                <span className="text-slate-400">Category:</span>
                <span className="col-span-2 font-semibold text-slate-700">{category}</span>
                <span className="text-slate-400">Email:</span>
                <span className="col-span-2 font-mono text-slate-600">{email}</span>
                <span className="text-slate-400">Timestamp:</span>
                <span className="col-span-2 text-slate-600">{new Date().toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all duration-200 cursor-pointer"
              >
                Submit another inquiry
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
