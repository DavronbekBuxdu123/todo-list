import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { NavigationMenuDemo } from "./NavigationMenu";
import Image from "next/image";
import Link from "next/link";
import { ModeToggle } from "./ModelToggle";

function Header() {
  return (
    <div className="container border flex items-center justify-between px-8 py-4 shadow-md mx-auto">
      <div>
        <Link className="cursor-pointer hidden md:block" href="/">
          <Image src="/next.svg" alt="Logo" width={70} height={70} />
        </Link>
      </div>
      <div className="z-20">
        <NavigationMenuDemo />
      </div>

      <header className="  hidden md:block">
        <div className="flex justify-end items-center p-4 gap-4 h-16 ">
          <ModeToggle />
          <SignedOut>
            <SignInButton />
            <SignUpButton></SignUpButton>
          </SignedOut>
          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </header>
    </div>
  );
}

export default Header;
