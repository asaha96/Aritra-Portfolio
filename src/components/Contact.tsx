import { useState } from "react";
import { ArrowUpRight, Mail, Github, Linkedin, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { useRecaptchaV3 } from "@/hooks/use-recaptcha-v3";

const FALLBACK_EMAIL = "asaha96@gatech.edu";

const contactLinks = [
  {
    icon: Github,
    label: "GitHub",
    href: "https://github.com/asaha96",
    description: "Open-source work and experiments",
  },
  {
    icon: Linkedin,
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/aritra-saha-522373261/",
    description: "Research and professional updates",
  },
];

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitPhase, setSubmitPhase] = useState<
    "idle" | "verifying" | "sending"
  >("idle");
  const [result, toast] = useState<{
    title: string;
    description: string;
    variant?: string;
  } | null>(null);
  const { execute: executeRecaptcha, isEnabled: recaptchaEnabled } =
    useRecaptchaV3();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    toast(null);
    setIsSubmitting(true);

    try {
      setSubmitPhase("verifying");
      const recaptchaToken = recaptchaEnabled
        ? await executeRecaptcha("contact")
        : null;
      if (recaptchaEnabled && !recaptchaToken) {
        toast({
          title: "Verification failed",
          description: `Please try again or email me directly at ${FALLBACK_EMAIL}`,
          variant: "destructive",
        });
        setIsSubmitting(false);
        setSubmitPhase("idle");
        return;
      }

      setSubmitPhase("sending");
      const { supabase } = await import("@/integrations/supabase/client");
      const { error } = await supabase.functions.invoke("send-contact-email", {
        body: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
          recaptchaToken: recaptchaToken ?? undefined,
        },
      });

      if (error) throw error;

      toast({
        title: "Message sent successfully!",
        description:
          "Thank you for reaching out. I'll get back to you within 24-48 hours.",
      });

      setFormData({ name: "", email: "", message: "" });
    } catch (error: unknown) {
      console.error("Error sending message:", error);
      toast({
        title: "Failed to send message",
        description: `Please try again or email me directly at ${FALLBACK_EMAIL}`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setSubmitPhase("idle");
    }
  };

  const buttonLabel =
    submitPhase === "verifying"
      ? "Verifying..."
      : submitPhase === "sending" || isSubmitting
        ? "Sending..."
        : "Send message";

  return (
    <div className="contact-list">
      <a href={"mailto:" + FALLBACK_EMAIL}>
        <Mail />
        {FALLBACK_EMAIL}
        <ArrowUpRight />
      </a>
      {contactLinks.map(({ icon: Icon, label, href }) => (
        <a key={label} href={href} target="_blank" rel="noreferrer">
          <Icon />
          {label}
          <ArrowUpRight />
        </a>
      ))}
      {import.meta.env.VITE_SUPABASE_URL &&
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3>Send a message</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-foreground"
                >
                  Name *
                </label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="w-full bg-transparent border-border/70 focus-visible:ring-primary/40"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-foreground"
                >
                  Email *
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  className="w-full bg-transparent border-border/70 focus-visible:ring-primary/40"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="message"
                className="text-sm font-medium text-foreground"
              >
                Message *
              </label>
              <Textarea
                id="message"
                name="message"
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="What are you working on?"
                rows={6}
                className="w-full resize-none bg-transparent border-border/70 focus-visible:ring-primary/40"
              />
            </div>

            {recaptchaEnabled && (
              <p className="text-xs text-muted-foreground">
                This site is protected by reCAPTCHA and the Google{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-foreground"
                >
                  Privacy Policy
                </a>{" "}
                and{" "}
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-foreground"
                >
                  Terms of Service
                </a>{" "}
                apply.
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="button-primary w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  {buttonLabel}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send message
                </>
              )}
            </button>

            {result && (
              <p role="status">
                <strong>{result.title}</strong> {result.description}
              </p>
            )}
          </form>
        )}
    </div>
  );
};
export default Contact;
