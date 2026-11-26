import Image from "next/image";
import Banner from "./homepage/banner";
import ServiceList from "./homepage/serviceList";
import AboutSection from "./homepage/about";
import AboutCTA from "./homepage/cta";

export default function Home() {
  return (
   <>
 
   <Banner/>
   <AboutSection/>
   <ServiceList/>
   <AboutCTA/>
   
   </>
  );
}
