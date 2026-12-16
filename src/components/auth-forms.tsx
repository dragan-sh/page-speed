"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { account } from "@/lib/data";
import { GoogleMark } from "./auth";
import { Button, cx } from "./ui";

const input =
  "h-12 w-full rounded-2xl bg-white px-4 text-[15px] ring-1 ring-[#D5D9E5] ring-inset outline-none focus:ring-2 focus:ring-blue";

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <span className="mt-2 block">{children}</span>
      {hint && <span className="mt-2 block text-[13px] text-muted-2">{hint}</span>}
    </label>
  );
}

function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 text-[13px] text-muted-2">
      <span className="h-px flex-1 bg-line" />
      {children}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

function ShowcaseNote() {
  return <p className="mt-3 text-center text-[13px] text-muted-2">This is a showcase, so any details sign you in.</p>;
}

function useEnter(to = "/") {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return {
    busy,
    go: () => {
      setBusy(true);
      setTimeout(() => router.push(to), 450);
    },
  };
}

export function SignInForm() {
  const { busy, go } = useEnter();
  const [resetSent, setResetSent] = useState(false);
  return (
    <>
      <h1 className="text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">Sign in</h1>
      <p className="mt-4 text-[17px] text-muted-2 lg:text-base">Welcome back. Check how your sites did this week.</p>
      <form
        className="mt-7 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <Field label="Work email">
          <input type="email" name="email" autoComplete="email" defaultValue={account.email} required className={input} />
        </Field>
        <Field label="Password">
          <input type="password" name="password" autoComplete="current-password" defaultValue="showcase-only" className={input} />
        </Field>
        <div className="flex items-center justify-between gap-3 text-sm">
          <label className="flex cursor-pointer items-center gap-2.5 text-muted-2">
            <input type="checkbox" defaultChecked className="size-5 cursor-pointer accent-blue" />
            Keep me signed in
          </label>
          <button
            type="button"
            onClick={() => setResetSent(true)}
            className="cursor-pointer font-semibold text-blue hover:underline"
          >
            Forgot password?
          </button>
        </div>
        {resetSent && (
          <p role="status" className="rounded-2xl bg-blue-soft px-4 py-3 text-sm">
            We sent a reset link to {account.email}.
          </p>
        )}
        <Button type="submit" variant="dark" disabled={busy} className={cx("w-full", busy && "opacity-70")}>
          {busy ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <div className="my-5">
        <Divider>or</Divider>
      </div>
      <Button variant="soft" onClick={go} className="w-full">
        <GoogleMark />
        Continue with Google
      </Button>
      <p className="mt-8 text-center text-[15px]">
        New to PageSpeed Pilot?{" "}
        <Link href="/sign-up/" className="font-semibold text-blue hover:underline">
          Create an account
        </Link>
      </p>
      <ShowcaseNote />
    </>
  );
}

export function SignUpForm() {
  const { busy, go } = useEnter("/welcome/");
  const [agreed, setAgreed] = useState(true);
  return (
    <>
      <h1 className="text-[40px] leading-[1.05] font-bold tracking-[-0.03em]">Create your account</h1>
      <p className="mt-4 text-[17px] text-muted-2 lg:text-base">Free for one site. No card needed.</p>
      <Button variant="soft" onClick={go} className="mt-7 w-full">
        <GoogleMark />
        Sign up with Google
      </Button>
      <div className="my-5">
        <Divider>or with email</Divider>
      </div>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (agreed) go();
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="First name">
            <input name="given-name" autoComplete="given-name" defaultValue="Jane" className={input} />
          </Field>
          <Field label="Last name">
            <input name="family-name" autoComplete="family-name" defaultValue="Doe" className={input} />
          </Field>
        </div>
        <Field label="Work email">
          <input type="email" name="email" autoComplete="email" defaultValue={account.email} required className={input} />
        </Field>
        <Field label="Password" hint="At least 10 characters.">
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            defaultValue="showcase-only"
            minLength={10}
            className={input}
          />
        </Field>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-2">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="size-5 cursor-pointer accent-blue"
          />
          I agree to the Terms and the Privacy policy.
        </label>
        <Button type="submit" variant="dark" disabled={busy || !agreed} className={cx("w-full", (busy || !agreed) && "opacity-60")}>
          {busy ? "Creating your account..." : "Create account"}
        </Button>
      </form>
      <p className="mt-8 text-center text-[15px]">
        Already have an account?{" "}
        <Link href="/sign-in/" className="font-semibold text-blue hover:underline">
          Sign in
        </Link>
      </p>
      <ShowcaseNote />
    </>
  );
}
