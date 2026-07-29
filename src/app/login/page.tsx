import { redirect } from "next/navigation";
import { gateEnabled } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const { error, next } = await searchParams;
  if (!gateEnabled()) redirect("/");

  return (
    <div className="login-wrap">
      <style>{css}</style>
      {/* Plain form → route handler, so sign-in works without client JS. */}
      <form className="login-card" action="/api/login" method="post">
        <div className="login-logo">UK<span>SC</span></div>
        <div className="login-sub">MANAGEMENT CONSOLE</div>

        <label>
          <span>Password</span>
          <input name="password" type="password" autoFocus autoComplete="current-password" />
        </label>
        <input type="hidden" name="next" value={next ?? "/"} />

        {error && <div className="login-err">Incorrect password — try again.</div>}

        <button type="submit">Sign in</button>
        <div className="login-foot">Authorised access only.</div>
      </form>
    </div>
  );
}

const css = `
.login-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f1f2f4; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.login-card { width: 100%; max-width: 360px; background: #fff; border: 1px solid #e1e3e5; border-radius: 14px; padding: 28px; box-shadow: 0 1px 3px rgba(22,29,37,0.08); display: flex; flex-direction: column; gap: 14px; }
.login-logo { font-size: 26px; font-weight: 800; letter-spacing: 1px; color: #202223; }
.login-logo span { color: #008060; }
.login-sub { font-size: 11px; letter-spacing: 2px; color: #6d7175; margin-top: -12px; }
.login-card label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #6d7175; margin-top: 6px; }
.login-card input { font: inherit; font-size: 15px; padding: 10px 12px; border: 1px solid #c9cccf; border-radius: 8px; }
.login-card input:focus { outline: 2px solid #cfe0f5; border-color: #2c6ecb; }
.login-card button { font: inherit; font-size: 15px; font-weight: 600; padding: 11px; border: none; border-radius: 8px; background: #008060; color: #fff; cursor: pointer; }
.login-card button:hover { background: #006e52; }
.login-err { font-size: 13px; color: #d72c0d; background: #fef3f1; border: 1px solid #f4c7bf; border-radius: 8px; padding: 8px 10px; }
.login-foot { font-size: 12px; color: #8c9196; text-align: center; }
`;
