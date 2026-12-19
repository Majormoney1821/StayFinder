const photoListings = [
  {
    id: 1,
    imageId: "34557960",
    title: "Modern apartment building",
    location: "Victoria Island, Lagos",
    type: "Apartment",
    photoNote: "Residential building photo from Lagos",
    photoSource: "https://www.pexels.com/photo/modern-high-rise-building-in-lagos-nigeria-34557960/",
  },
  {
    id: 2,
    imageId: "41086758",
    title: "Homes in an urban neighborhood",
    location: "Lagos",
    type: "House",
    photoNote: "Aerial housing photo from Lagos",
    photoSource: "https://www.pexels.com/photo/aerial-view-of-urban-housing-development-in-lagos-41086758/",
  },
  {
    id: 3,
    imageId: "34591375",
    title: "Contemporary home entrance",
    location: "Ogidi, Anambra",
    type: "House",
    photoNote: "Modern home entrance in Ogidi",
    photoSource: "https://www.pexels.com/photo/modern-house-entrance-with-brick-and-glass-34591375/",
  },
  {
    id: 4,
    imageId: "16791339",
    title: "Apartment with a swimming pool",
    location: "Lagos",
    type: "Apartment",
    photoNote: "Apartment exterior in Lagos",
    photoSource: "https://www.pexels.com/photo/man-standing-on-terrace-of-resort-apartment-with-swimming-pool-16791339/",
  },
  {
    id: 5,
    imageId: "36622005",
    title: "New apartment development",
    location: "Lagos",
    type: "Apartment",
    photoNote: "Apartment complex under construction",
    photoSource: "https://www.pexels.com/photo/modern-apartment-complex-under-construction-in-lagos-36622005/",
  },
  {
    id: 6,
    imageId: "34432716",
    title: "Tropical apartment homes",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Modern apartments in Abuja",
    photoSource: "https://www.pexels.com/photo/tropical-apartments-in-abuja-nigeria-34432716/",
  },
  {
    id: 7,
    imageId: "38040969",
    title: "Modern home at dusk",
    location: "Abuja",
    type: "House",
    photoNote: "Modern home exterior in Abuja",
    photoSource: "https://www.pexels.com/it-it/foto/casa-moderna-ed-elegante-ad-abuja-al-tramonto-38040969/",
  },
  {
    id: 8,
    imageId: "41353364",
    title: "Residential area near Banana Island",
    location: "Banana Island, Lagos",
    type: "House",
    photoNote: "Aerial residential area photo",
    photoSource: "https://www.pexels.com/photo/aerial-view-of-banana-island-lagos-nigeria-41353364/",
  },
  {
    id: 9,
    imageId: "36482934",
    title: "Comfortable Abuja interior",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Interior photo from Abuja",
    photoSource: "https://www.pexels.com/photo/cozy-abuja-interior-with-neutral-tones-36482934/",
  },
  {
    id: 10,
    imageId: "20019416",
    title: "Living room with two sofas",
    location: "Nigeria",
    type: "House",
    photoNote: "Living room interior in Nigeria",
    photoSource: "https://www.pexels.com/photo/interior-of-a-clean-living-room-with-two-sofas-curtains-and-pictures-hanging-on-a-wall-20019416/",
  },
  {
    id: 11,
    imageId: "16237939",
    title: "Minimalist home interior",
    location: "Abuja",
    type: "Studio",
    photoNote: "Minimalist interior in Abuja",
    photoSource: "https://www.pexels.com/photo/minimalist-interior-in-a-round-mirror-reflection-16237939/",
  },
  {
    id: 12,
    imageId: "36450270",
    title: "Bright modern living room",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Living room interior in Abuja",
    photoSource: "https://www.pexels.com/photo/cozy-living-room-with-modern-decor-in-abuja-36450270/",
  },
  {
    id: 13,
    imageId: "36482951",
    title: "Living room with modern art",
    location: "Abuja",
    type: "House",
    photoNote: "Living room interior in Abuja",
    photoSource: "https://www.pexels.com/photo/cozy-living-room-interior-with-modern-art-36482951/",
  },
  {
    id: 14,
    imageId: "36420200",
    title: "Elegant Abuja living room",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Living room interior in Abuja",
    photoSource: "https://www.pexels.com/photo/cozy-living-room-interior-with-elegant-decor-36420200/",
  },
  {
    id: 15,
    imageId: "39854853",
    title: "Open kitchen and living room",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Kitchen and living room interior in Abuja",
    photoSource: "https://www.pexels.com/ru-ru/photo/39854853/",
  },
  {
    id: 16,
    imageId: "39854864",
    title: "Minimalist modern kitchen",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Kitchen interior in Abuja",
    photoSource: "https://www.pexels.com/photo/modern-minimalist-kitchen-interior-in-abuja-39854864/",
  },
  {
    id: 17,
    imageId: "40079497",
    title: "Living room in natural tones",
    location: "Abuja",
    type: "House",
    photoNote: "Living room interior in Abuja",
    photoSource: "https://www.pexels.com/ru-ru/photo/40079497/",
  },
  {
    id: 18,
    imageId: "36482935",
    title: "Calm modern bedroom",
    location: "Abuja",
    type: "Apartment",
    photoNote: "Bedroom interior in Abuja",
    photoSource: "https://www.pexels.com/photo/cozy-bedroom-with-soft-lighting-and-neutral-tones-36482935/",
  },
  {
    id: 19,
    imageId: "33619684",
    title: "Modern bedroom in Kaduna",
    location: "Kaduna",
    type: "Apartment",
    photoNote: "Bedroom interior in Kaduna",
    photoSource: "https://www.pexels.com/photo/modern-bedroom-interior-with-stylish-decor-33619684/",
  },
  {
    id: 20,
    imageId: "37100309",
    title: "Stylish Lekki interior",
    location: "Lekki, Lagos",
    type: "Apartment",
    photoNote: "Interior photo from Lekki",
    photoSource: "https://www.pexels.com/photo/stylish-interior-with-hanging-lights-and-plants-37100309/",
  },
]

const priceBands = [
  { min: 1500000, max: 3000000 },
  { min: 3100000, max: 5000000 },
  { min: 5100000, max: 7000000 },
  { min: 7100000, max: 9000000 },
]

export const properties = photoListings.map((listing, index) => {
  const priceBand = priceBands[index % priceBands.length]

  return {
    ...listing,
    image: `https://images.pexels.com/photos/${listing.imageId}/pexels-photo-${listing.imageId}.jpeg?auto=compress&cs=tinysrgb&w=1400`,
    description: `${listing.photoNote}. This is an illustrative photo for a StayFinder sample listing, not a verified property listing.`,
    price:
      priceBand.min +
      ((index * 137000) % (priceBand.max - priceBand.min + 1)),
    period: "year",
    bedrooms: (index % 4) + 1,
    bathrooms: ((index + 2) % 4) + 1,
    tag:
      index % 5 === 0
        ? "New listing"
        : index % 3 === 0
          ? "Popular"
          : "Available",
    listingStatus: "Sample",
  }
})

export function formatPrice(price) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price)
}