import type { Metadata } from "next";
import SimpleCard from "@/components/layout/SimpleCard";

export const metadata: Metadata = { title: "Privacy · Ved Vyas" };

export default function PrivacyPage() {
  return (
    <SimpleCard title="Privacy">
      <p><strong>What we store.</strong> Your name, email address, a one-way hash of your password, and your reading progress, bookmarks and journal entries.</p>
      <p><strong>In your browser.</strong> A sign-in cookie lasting up to 30 days, and a local copy of your progress that is removed when you sign out. We use no advertising or analytics cookies.</p>
      <p><strong>AI features.</strong> Search questions, and questions you ask about a verse, are sent to our AI provider to produce an answer. Don&apos;t include personal information in them.</p>
      <p><strong>Abuse prevention.</strong> We keep short-lived, hashed records of IP addresses and email addresses to limit repeated requests.</p>
      <p><strong>Service providers.</strong> Hosting is provided by Vercel and the database by Supabase. If email is enabled, messages are sent through Resend.</p>
      <p><strong>Your choices.</strong> You can delete your account and its data at any time from the account page.</p>
    </SimpleCard>
  );
}
