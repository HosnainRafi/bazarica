import Category from "@/Components/HomeComponent/Category";
import ComboOfferSection from "@/Components/HomeComponent/ComboOffer";
import HomeSlider from "@/Components/HomeComponent/HomeSlider";
import JustForYou from "@/Components/HomeComponent/JustForYou";
import FlashSaleSection from "@/Components/HomeComponent/OnSale";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import MidBanner from "../Components/HomeComponent/MidBanner";
import ServiceCards from "../Components/HomeComponent/ServiceCard";

export default async function Home() {
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch (err) {
    console.error("getServerSession error on Home page:", err);
    session = null;
  }
  return (
    <div className="w-full max-w-[1370px] mx-auto ">
      {/* <SiteNoticePopup/> */}
      <HomeSlider />
      <ServiceCards />
      <FlashSaleSection />
      <ComboOfferSection />
      <Category />
      <MidBanner />
      <JustForYou />
    </div>
  );
}
