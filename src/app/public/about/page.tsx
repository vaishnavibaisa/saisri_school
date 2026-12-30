import PublicNavbar from "@/components/shared/PublicNavbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />
      
      {/* Hero Banner */}
      <section className="bg-primary text-white py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-extrabold mb-4">About Srisai Model School</h1>
          <p className="text-lg text-blue-100">
            Nurturing young minds with values, discipline, and academic excellence.
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Our Vision & Mission</h2>
          <p className="text-slate-600 mb-6 leading-relaxed">
            At Srisai Model School, we aim to provide a holistic educational environment that empowers students to develop critical thinking, moral integrity, and leadership qualities. Our mission is to bridge traditional values with modern technological learning.
          </p>
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-primary mb-1">🎯 Vision</h3>
              <p className="text-sm text-slate-600">To create a community of lifelong learners equipped to navigate and shape a dynamic global future.</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-primary mb-1">🚀 Mission</h3>
              <p className="text-sm text-slate-600">Delivering quality education through innovative teaching methods, dedicated faculty, and state-of-the-art digital infrastructure.</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Principal's Message</h3>
          <blockquote className="text-slate-600 italic mb-6 leading-relaxed">
            &ldquo;Education is not merely the accumulation of facts, but the training of the mind to think. Here at Srisai Model School, we foster curiosity, resilience, and compassion in every student who walks through our doors.&rdquo;
          </blockquote>
          <div className="font-bold text-primary">Dr. K. Ramesh Rao</div>
          <div className="text-xs text-slate-500">Principal, Srisai Model School</div>
        </div>
      </section>
    </div>
  );
}