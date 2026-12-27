import { getLocale, getTranslations } from "next-intl/server";
import HeroSection from "./HeroSection";
import MarqueeStrip from "./MarqueeStrip";
import FloorPlanSection from "./FloorPlanSection";
import RoomsSection from "./RoomsSection";
import VideoTourSection from "./VideoTourSection";
import ExperienceSection from "./ExperienceSection";
import GallerySection from "./GallerySection";
import LocationSection from "./LocationSection";
import ReviewsSection from "./ReviewsSection";
import FaqSection from "./FaqSection";
import BookingCtaSection from "./BookingCtaSection";
import { bannerTextForLocale, fetchEntityBanners, receptionHoursFromBanners } from "@/lib/api/banners";
import { fetchHouseGalleryImages, resolveGalleryImages } from "@/lib/api/galleries";
import { fetchEntityLocation } from "@/lib/api/location";
import { fetchHouseFloorPlan } from "@/lib/api/floorPlan";
import { fetchReceptionHoursDisplay } from "@/lib/api/openingHours";
import { WEEKDAY_ISO_TO_KEY } from "@/lib/openingHoursDisplay";
import { fetchHouseMinRoomPrice } from "@/lib/api/pricings";
import {
  fetchBookableRoomCards,
  fetchHomeRooms,
  fetchHouseCommonPlaces,
  fetchHouseServicePlaces,
  mergeRoomCapacityFields,
  minHomeRoomPrice,
} from "@/lib/api/rooms";
import { homeRooms, startingPrice as fallbackStartingPrice } from "@/lib/rooms";

export default async function HomePage() {
  const locale = await getLocale();
  const tOpeningHours = await getTranslations("home.openingHours");
  const openingHoursCopy = {
    t: (key, values) => tOpeningHours(key, values),
    weekday: (isoDay) => tOpeningHours(`weekdays.${WEEKDAY_ISO_TO_KEY[isoDay]}`),
  };

  const [entityBanners, apiRooms, bookableRooms, entityLocation, apiGallery, commonPlaces, servicePlaces, floorPlan, priceSummary, receptionHoursDisplay] =
    await Promise.all([
      fetchEntityBanners(locale),
      fetchHomeRooms(),
      fetchBookableRoomCards(),
      fetchEntityLocation(locale),
      fetchHouseGalleryImages(),
      fetchHouseCommonPlaces(),
      fetchHouseServicePlaces(),
      fetchHouseFloorPlan(),
      fetchHouseMinRoomPrice(),
      fetchReceptionHoursDisplay(locale, openingHoursCopy),
    ]);
  const galleryImages = resolveGalleryImages(apiGallery);
  const roomsForHome = mergeRoomCapacityFields(
    apiRooms.length ? apiRooms : homeRooms,
    bookableRooms,
  );
  let marqueeItems = entityBanners
    .map((row) => bannerTextForLocale(row, locale))
    .filter(Boolean);

  if (!marqueeItems.length) {
    const t = await getTranslations("home.marquee");
    marqueeItems = t.raw("items");
  }

  const heroStartingPrice =
    priceSummary?.min_price ??
    minHomeRoomPrice(roomsForHome) ??
    fallbackStartingPrice;
  const heroReceptionHours =
    receptionHoursDisplay?.short ?? receptionHoursFromBanners(entityBanners, locale);
  const receptionHoursCta = receptionHoursDisplay?.cta ?? null;
  const receptionHoursFaq = receptionHoursDisplay?.faq ?? null;

  return (
    <div className="home-page-sans">
      <HeroSection
        startingPriceKz={heroStartingPrice}
        startingPriceCurrency={
          priceSummary
            ? { symbol: priceSummary.symbol, code: priceSummary.currency_code }
            : null
        }
        receptionHours={heroReceptionHours}
        bookingRooms={roomsForHome}
        airbnbHref={entityLocation?.airbnbHref ?? null}
      />
      <MarqueeStrip items={marqueeItems} />
      <FloorPlanSection
        rooms={roomsForHome}
        commons={commonPlaces}
        services={servicePlaces}
        floorPlan={floorPlan}
      />
      <RoomsSection rooms={roomsForHome} airbnbHref={entityLocation?.airbnbHref ?? null} />
      <VideoTourSection />
      <ExperienceSection />
      <GallerySection images={galleryImages} />
      <LocationSection location={entityLocation} />
      <ReviewsSection location={entityLocation} />
      <FaqSection />
      <BookingCtaSection location={entityLocation} />
    </div>
  );
}