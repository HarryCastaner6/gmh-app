import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Facebook, Twitter, Instagram, Linkedin, Wrench } from "lucide-react";

export const FooterSection = () => {
  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "X (Twitter)" },
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
  ];

  const footerLinks = [
    {
      title: "Platform",
      links: [
        { label: "Browse Services", href: "/directory" },
        { label: "List Your Business", href: "/get-started" },
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About GMH", href: "/about" },
        { label: "Pricing", href: "/pricing" },
        { label: "Contact Us", href: "/contact" },
        { label: "Partner Program", href: "/affiliate-link-request" },
      ],
    },
  ];

  return (
    <footer className="bg-gmh-slate text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand Section */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gmh-emerald flex items-center justify-center">
                <Wrench className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-white font-extrabold text-2xl block leading-tight">GMH</span>
                <span className="text-white/50 text-xs font-medium">Get Myself Help</span>
              </div>
            </div>

            <p className="text-white/60 mb-6 max-w-md leading-relaxed">
              Your one-stop platform to find trusted local service professionals. From painters to plumbers, remodelers to roofers — get the help you need, fast.
            </p>

            <div className="flex space-x-3">
              {socialLinks.map((social) => (
                <Button
                  key={social.label}
                  variant="ghost"
                  size="icon"
                  asChild
                  className="text-white/60 hover:text-gmh-emerald hover:bg-white/10 transition-all duration-300"
                >
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow us on ${social.label}`}
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                </Button>
              ))}
            </div>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="font-semibold text-white mb-4">{section.title}</h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-white/60 hover:text-gmh-emerald transition-colors text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Separator className="bg-white/10 mb-8" />

        <div className="flex flex-col md:flex-row items-center justify-between text-sm text-white/50">
          <div className="mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} Get Myself Help. All rights reserved.
          </div>
          <div className="flex items-center space-x-1">
            <span>Powered by</span>
            <Link
              to="/"
              className="text-gmh-emerald hover:text-gmh-emerald-light font-medium transition-colors"
            >
              GMH
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
