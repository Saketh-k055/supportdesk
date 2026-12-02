import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BarChart3,
  CheckCircle2,
  Clock,
  Layers,
  MessageSquare,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";

export const metadata = {
  title: "SupportDesk | Support Ticket Management",
  description:
    "Manage support requests, track tickets, collaborate with your team and resolve issues efficiently.",
};

const features = [
  {
    icon: Ticket,
    title: "Ticket Management",
    description:
      "Create, organize and track support tickets from submission to resolution.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access",
    description:
      "Separate Admin and User permissions with secure access to application features.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description:
      "Assign tickets to administrators and keep conversations organized.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Stay informed about assignments, comments and ticket status changes.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Monitor ticket activity, priorities, resolution rates and monthly trends.",
  },
  {
    icon: Layers,
    title: "Category Management",
    description:
      "Organize support requests into categories for easier tracking.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Create a ticket",
    description:
      "Submit your support request with a description, category and priority.",
    icon: Ticket,
  },
  {
    number: "02",
    title: "Get assigned",
    description:
      "An administrator reviews the request and assigns it to the support team.",
    icon: Users,
  },
  {
    number: "03",
    title: "Track progress",
    description:
      "Follow comments, updates and status changes through your dashboard.",
    icon: Clock,
  },
  {
    number: "04",
    title: "Resolve the issue",
    description:
      "Monitor the resolution and keep a record of the complete ticket history.",
    icon: CheckCircle2,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5138F5] text-white shadow-sm">
              <Ticket size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Support<span className="text-[#5138F5]">Desk</span>
              </h1>
              <p className="text-[10px] font-medium tracking-widest text-slate-400">
                SUPPORT MANAGEMENT
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-[#5138F5]"
            >
              Features
            </a>

            <a
              href="#workflow"
              className="text-sm font-medium text-slate-600 transition hover:text-[#5138F5]"
            >
              How It Works
            </a>

            <a
              href="#about"
              className="text-sm font-medium text-slate-600 transition hover:text-[#5138F5]"
            >
              About
            </a>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-flex"
            >
              Log In
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5138F5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4328D9]"
            >
              Get Started
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#080F27] via-[#111A3B] to-[#1E1B4B]">
        {/* Background decorations */}
        <div className="pointer-events-none absolute -right-32 -top-20 -z-10 h-112.5 w-112.5 rounded-full bg-[#5138F5]/20 blur-3xl" />
        <div className="pointer-events-none absolute -left-32 top-52 -z-10 h-72 w-72 rounded-full bg-[#6478FF]/15 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 md:py-9 lg:grid-cols-2 lg:px-10">
          {/* Hero Content */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 py-3 shadow-sm backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-xs font-semibold text-white">
                One place for all your support requests
              </span>
            </div>

            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-[1.13] tracking-tight text-white sm:text-5xl lg:text-[58px]">
              Support your team.
              <span className="mt-2 block text-[#8B7CFF]">
                Resolve issues faster.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Simplify support management with a centralized platform to create
              tickets, collaborate with your team, track progress and resolve
              issues efficiently.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-3 rounded-xl bg-[#5138F5] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#DCD6FF] transition hover:-translate-y-0.5 hover:bg-[#4328D9]"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-4 text-sm font-bold text-white transition hover:border-white/50 hover:bg-white/10"
              >
                Sign In
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-600" />
                Secure authentication
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-600" />
                Role-based access
              </span>

              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-green-600" />
                Centralized tracking
              </span>
            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-[32px] bg-[#5138F5]/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-black/30 sm:p-7">
              {/* Preview Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-semibold text-[#5138F5]">
                    SUPPORTDESK OVERVIEW
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    Dashboard
                  </h2>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EFFF] text-[#5138F5]">
                  <BarChart3 size={21} />
                </div>
              </div>

              {/* Statistics */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F1EFFF] p-4">
                  <Ticket size={20} className="text-[#5138F5]" />
                  <p className="mt-4 text-2xl font-bold text-slate-900">128</p>
                  <p className="mt-1 text-xs text-slate-500">Total Tickets</p>
                </div>

                <div className="rounded-2xl bg-amber-50 p-4">
                  <Clock size={20} className="text-amber-600" />
                  <p className="mt-4 text-2xl font-bold text-slate-900">24</p>
                  <p className="mt-1 text-xs text-slate-500">In Progress</p>
                </div>

                <div className="rounded-2xl bg-green-50 p-4">
                  <CheckCircle2 size={20} className="text-green-600" />
                  <p className="mt-4 text-2xl font-bold text-slate-900">86</p>
                  <p className="mt-1 text-xs text-slate-500">Resolved</p>
                </div>

                <div className="rounded-2xl bg-blue-50 p-4">
                  <MessageSquare size={20} className="text-blue-600" />
                  <p className="mt-4 text-2xl font-bold text-slate-900">18</p>
                  <p className="mt-1 text-xs text-slate-500">New Updates</p>
                </div>
              </div>

              {/* Ticket Progress */}
              <div className="mt-6 rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">
                    Ticket Overview
                  </h3>
                  <span className="text-xs text-slate-400">Sample preview</span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-slate-600">
                        Resolved
                      </span>
                      <span className="font-semibold text-green-600">67%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 w-[67%] rounded-full bg-green-500" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-slate-600">
                        In Progress
                      </span>
                      <span className="font-semibold text-amber-600">19%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 w-[19%] rounded-full bg-amber-500" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-slate-600">Open</span>
                      <span className="font-semibold text-blue-600">14%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 w-[14%] rounded-full bg-blue-500" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Notification */}
              {/* <div className="absolute -bottom-5 -left-3 flex max-w-[240px] items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:-left-10">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1EFFF] text-[#5138F5]">
                  <Bell size={19} />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Ticket assigned
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    A new support request is waiting.
                  </p>
                </div>

                <span className="h-2 w-2 shrink-0 rounded-full bg-[#5138F5]" />
              </div> */}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="border-y border-slate-200 bg-white py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#5138F5]">
              Platform Features
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything your support team needs
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-500">
              Manage support operations with organized workflows, clear
              visibility and tools designed to simplify everyday work.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C9C0FF] hover:bg-white hover:shadow-xl hover:shadow-[#DCD6FF]/60"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F1EFFF] text-[#5138F5] transition group-hover:bg-[#5138F5] group-hover:text-white">
                    <Icon size={23} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="bg-slate-50 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#5138F5]">
              Simple Workflow
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              From request to resolution
            </h2>

            <p className="mt-4 text-base leading-7 text-slate-500">
              A structured workflow keeps every support request visible and
              accountable.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F1EFFF] text-[#5138F5]">
                      <Icon size={22} />
                    </div>

                    <span className="text-3xl font-extrabold text-slate-300">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#5138F5]">
              Built for Better Support
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Keep every request organized and every team member informed.
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-500">
              SupportDesk brings ticket management, team assignments,
              communication and reporting into one centralized platform. Users
              can follow their requests while administrators get the visibility
              needed to manage support operations.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#5138F5] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#4328D9]"
            >
              Create Your Account
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <ShieldCheck size={27} className="text-[#5138F5]" />
              <h3 className="mt-5 font-bold text-slate-900">Secure Access</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Authentication and role-based permissions.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-[#F1EFFF] p-6">
              <Users size={27} className="text-[#5138F5]" />
              <h3 className="mt-5 font-bold text-slate-900">Team Workflow</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Clear assignments and organized collaboration.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#F1EFFF] p-6">
              <BarChart3 size={27} className="text-[#5138F5]" />
              <h3 className="mt-5 font-bold text-slate-900">Clear Insights</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Track ticket activity through dashboard analytics.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <MessageSquare size={27} className="text-[#5138F5]" />
              <h3 className="mt-5 font-bold text-slate-900">
                Better Communication
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Keep ticket discussions and updates together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-slate-50 px-5 py-20 sm:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-[#080F27] via-[#17204A] to-[#5138F5] px-7 py-14 text-center shadow-xl shadow-[#DCD6FF] sm:px-14 sm:py-16">
          <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border-[45px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full border-[45px] border-white/10" />

          <div className="relative">
            <p className="text-sm font-semibold tracking-widest text-[#C8C0FF]">
              GET STARTED WITH SUPPORTDESK
            </p>

            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight text-white sm:text-4xl">
              Make support requests simpler to manage.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-violet-100 sm:text-base">
              Bring your support activities together and make every ticket
              easier to track, manage and resolve.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#5138F5] transition hover:bg-[#F1EFFF]"
              >
                Get Started
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center rounded-xl border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5138F5] text-white">
              <Ticket size={21} />
            </div>

            <div>
              <p className="font-bold text-slate-900">SupportDesk</p>
              <p className="text-xs text-slate-400">
                Support Management System
              </p>
            </div>
          </Link>

          <div className="flex flex-wrap gap-6 text-sm text-slate-500">
            <a href="#features" className="hover:text-[#5138F5]">
              Features
            </a>

            <a href="#workflow" className="hover:text-[#5138F5]">
              How It Works
            </a>

            <Link href="/login" className="hover:text-[#5138F5]">
              Login
            </Link>

            <Link href="/register" className="hover:text-[#5138F5]">
              Register
            </Link>
          </div>

          <p className="text-xs text-slate-400">
            © 2026 SupportDesk. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
