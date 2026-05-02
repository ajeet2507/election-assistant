"use client";

import React, { forwardRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

interface CaptchaProps {
  onChange: (token: string | null) => void;
  theme?: 'light' | 'dark';
}

const Captcha = forwardRef<ReCAPTCHA, CaptchaProps>(({ onChange, theme = 'light' }, ref) => {
  // Use public test key if environment variable is missing
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

  return (
    <div className="flex justify-center my-4 overflow-hidden rounded-xl border border-slate-100 shadow-sm">
      <ReCAPTCHA
        ref={ref}
        sitekey={siteKey}
        onChange={onChange}
        theme={theme}
      />
    </div>
  );
});

Captcha.displayName = 'Captcha';

export default Captcha;
