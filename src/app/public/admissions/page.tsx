import PublicNavbar from "@/components/shared/PublicNavbar";

export default function AdmissionsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <section className="bg-primary text-white py-16 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-extrabold mb-4">Admissions Open (2026-2027)</h1>
          <p className="text-lg text-blue-100">
            Join the Srisai Model School family. Shape your child's future with us.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Admission Procedure</h2>
          <ol className="list-decimal list-inside space-y-3 text-slate-600">
            <li><strong className="text-slate-800">Submit Online Enquiry:</strong> Fill out the admission form below with student details.</li>
            <li><strong className="text-slate-800">Interaction / Assessment:</strong> Our academic counselor will schedule a brief interaction session.</li>
            <li><strong className="text-slate-800">Document Verification:</strong> Submit birth certificate, previous report cards, and transfer certificates.</li>
            <li><strong className="text-slate-800">Fee Payment:</strong> Complete admission fee formalities to confirm enrolment.</li>
          </ol>
        </div>

        {/* Enquiry Form */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Online Admission Enquiry Form</h2>
          <form className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Student Full Name</label>
                <input type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Enter student name" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Applying for Class</label>
                <select className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none">
                  <option>Class 6</option>
                  <option>Class 7</option>
                  <option>Class 8</option>
                  <option>Class 9</option>
                  <option>Class 10</option>
                </select>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Parent/Guardian Name</label>
                <input type="text" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Enter parent name" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone Number</label>
                <input type="tel" className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Enter phone number" required />
              </div>
            </div>
            <button type="submit" className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-blue-900 transition shadow">
              Submit Admission Enquiry
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}