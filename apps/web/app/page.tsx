export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <section className="max-w-lg rounded-2xl bg-white p-10 shadow-lg text-center">
        <h1 className="text-4xl font-bold text-blue-600">
          FixLink
        </h1>

        <p className="mt-4 text-lg text-slate-600">
          Find trusted repair technicians near you.
        </p>

        <button className="mt-8 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700">
          Get started
        </button>
      </section>
    </main>
  );
}
