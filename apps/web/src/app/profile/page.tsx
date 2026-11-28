import { ProfileForm } from "../components/profile-form";
import { SiteHeader } from "../components/site-header";

export default function ProfilePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 px-6 py-14 lg:px-12 lg:py-20">
        <h1 className="mb-12 text-5xl font-medium text-amethyst lg:text-7xl">
          Your profile
        </h1>
        <ProfileForm />
      </main>
    </>
  );
}