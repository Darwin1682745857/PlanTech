Tawk.to Chat Integration

Overview

- This project includes a client-only component to load the Tawk.to widget when the environment variable `NEXT_PUBLIC_TAWK_ID` is set.

How it works

- `components/tawk-chat.tsx` injects the official Tawk script into the `document.head` on the client side using `useEffect`.
- The component is mounted in the root `app/layout.tsx`, so the chat is available across the site.

Configuration

- Set the widget id in your environment (local `.env` or your hosting provider settings):
  NEXT_PUBLIC_TAWK_ID=your-widget-id/widget-hash

Best practices & notes

- Security/CSP: If you use a Content Security Policy, add `https://embed.tawk.to` to `script-src` and `https://tawk.to` to `connect-src`.
- Privacy: Make sure you disclose use of third-party chat widgets in your privacy policy.
- Disable chat for dev or special environments by leaving `NEXT_PUBLIC_TAWK_ID` empty.
- The script is idempotent; it checks `window.Tawk_API` before injecting to avoid duplication.

Troubleshooting

- If chat doesn't appear, confirm `NEXT_PUBLIC_TAWK_ID` is set and the widget is active in your Tawk dashboard.
- Check browser console for network or CSP errors and update `script-src` / `connect-src` accordingly.
