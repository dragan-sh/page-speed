import type { Metadata } from "next";
import { AuthFrame } from "@/components/auth";
import { SignUpForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Create your account" };

export default function SignUpPage() {
  return (
    <AuthFrame>
      <SignUpForm />
    </AuthFrame>
  );
}
