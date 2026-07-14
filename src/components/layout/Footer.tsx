import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-secondary/40">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-lg font-medium">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                HH
              </span>
              <span>Homely Hues</span>
            </Link>
            <p className="max-w-sm text-sm text-muted-foreground">
              Snap a photo of your room and let AI sketch out a fresh look — colors,
              layout and all. Free to try, no sign up, no credit card.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="mb-3 text-sm font-medium">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/design" className="transition-colors hover:text-primary">
                  Design a room
                </Link>
              </li>
              <li>
                <a href="/#pricing" className="transition-colors hover:text-primary">
                  Pricing
                </a>
              </li>
              <li>
                <Link to="/account" className="transition-colors hover:text-primary">
                  Your account
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-3 text-sm font-medium">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link to="/auth" className="transition-colors hover:text-primary">
                  Sign in
                </Link>
              </li>
              <li>
                <a href="/#pricing" className="transition-colors hover:text-primary">
                  Go premium
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {year} Homely Hues. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart size={14} className="fill-red-400 text-red-400" /> for cozy spaces
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
