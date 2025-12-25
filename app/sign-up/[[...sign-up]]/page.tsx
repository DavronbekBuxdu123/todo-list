import { SignUp } from "@clerk/nextjs";

export default function Page() {
  return (
    <div className="flex items-center justify-center mt-12 md:mt-24">
      <SignUp />
    </div>
  );
}
