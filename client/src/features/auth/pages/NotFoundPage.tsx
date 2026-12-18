import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import LogoWrapper from "../../../components/shared/LogoWrapper";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className='flex min-h-screen flex-col bg-[#f2f2f3] text-[#2b2c37] dark:bg-[#20212c] dark:text-white'>
      <header className='mx-auto w-full max-w-7xl px-6 py-6 sm:px-10'>
        <LogoWrapper />
      </header>

      <section className='flex flex-1 items-center justify-center px-6 py-12'>
        <div className='w-full max-w-xl text-center'>
          <p className='text-[clamp(7rem,22vw,11rem)] font-bold leading-none tracking-[-0.04em] text-[#D95D39]'>
            404
          </p>
          <h1 className='mt-6 text-3xl font-bold tracking-tight sm:text-4xl'>Page not found</h1>
          <p className='mx-auto mt-4 max-w-md text-base leading-7 text-[#777889] dark:text-[#B7B7C5]'>
            We couldn&apos;t find that page. Check the address, or head back to your boards.
          </p>

          <div className='mt-8 flex flex-wrap justify-center gap-3'>
            <Link
              to='/'
              className='inline-flex min-h-11 items-center gap-2 rounded-md bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C95030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95D39]'
            >
              Go to your boards
              <ArrowRight size={16} />
            </Link>
            <button
              type='button'
              onClick={() => navigate(-1)}
              className='inline-flex min-h-11 items-center gap-2 rounded-md border border-[#D8D8DE] px-5 py-2.5 text-sm font-semibold text-[#555665] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95D39] dark:border-[#4A4B59] dark:text-[#E1E1E8] dark:hover:bg-[#2B2C37]'
            >
              <ArrowLeft size={16} />
              Go back
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
