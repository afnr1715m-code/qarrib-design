import { useState } from "react";
import { Phone, Mail, MessageCircle } from "lucide-react";
import Button from "../../components/ui/Button";
import BackLink from "../../components/ui/BackLink";
import useSeo from "../../hooks/useSeo";

export default function ContactScreen() {
  useSeo({ title: "تواصل معنا", description: "تواصل مع فريق قَرِّب لأي استفسار أو اقتراح." });
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:px-8">
      <BackLink />
      <h1 className="text-h1 mb-3 text-ink">تواصل معنا</h1>
      <p className="text-body-sm mb-6 text-ink-muted">عندك استفسار أو اقتراح؟ فريق قَرِّب يسعد بسماعك.</p>

      <div className="mb-6 grid grid-cols-3 gap-2.5">
        <a href="tel:+966920000000" className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-4">
          <Phone size={18} className="text-deep-green" />
          <span className="text-caption font-semibold text-ink">اتصال</span>
        </a>
        <a href="mailto:support@qarrib.sa" className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-4">
          <Mail size={18} className="text-deep-green" />
          <span className="text-caption font-semibold text-ink">إيميل</span>
        </a>
        <a
          href="https://wa.me/966920000000"
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-white py-4"
        >
          <MessageCircle size={18} className="text-deep-green" />
          <span className="text-caption font-semibold text-ink">واتساب</span>
        </a>
      </div>

      {sent ? (
        <div className="rounded-2xl border border-line bg-light-sage/30 p-5 text-center">
          <p className="text-body-sm font-semibold text-ink">تم استلام رسالتك، شكرًا لتواصلك معنا!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">الاسم</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-body-sm mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <label className="block">
            <span className="text-body-sm font-semibold text-ink">رسالتك</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="text-body-sm mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-primary-green"
            />
          </label>
          <Button variant="primary" size="lg" disabled={!name.trim() || !message.trim()} onClick={() => setSent(true)}>
            إرسال
          </Button>
        </div>
      )}
    </div>
  );
}
