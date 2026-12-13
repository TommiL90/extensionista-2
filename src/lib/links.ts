export const wazeUrl = (lat: number, lng: number) => "https://waze.com/ul?ll=" + lat + "," + lng + "&navigate=yes&utm_source=qualpraia";
export const gmapsUrl = (lat: number, lng: number, origin?: { lat: number; lng: number }) =>
  "https://www.google.com/maps/dir/?api=1&destination=" + lat + "," + lng + "&travelmode=driving" + (origin ? "&origin=" + origin.lat + "," + origin.lng : "");
