import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PowerRewards from "@/components/PowerRewards";
export default function ReferralProgram() {
  return (
    <div className="min-h-screen bg-[#0B1D51] pt-24">
      <Navbar />
      <main>
        <PowerRewards standalone />
      </main>
      <Footer />
    </div>
  );
}
