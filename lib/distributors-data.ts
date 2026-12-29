/**
 * Static distributor data — NO server imports.
 * Safe to import from "use client" components.
 * Keep in sync with db/seed.ts.
 */

export type DistributorType = "distributor" | "store" | "showroom";

export type Distributor = {
  id: string;
  wilaya: number;
  name: string;
  city: string;
  address: string;
  phone?: string;
  type: DistributorType;
  lat?: number;
  lng?: number;
};

export const DISTRIBUTORS: Distributor[] = [
  { id: "alg-1", wilaya: 16, name: "PAINTIRO Showroom Alger",         city: "Alger",        address: "Centre-ville, Alger",        type: "showroom",    lat: 36.7372,  lng: 3.0866  },
  { id: "alg-2", wilaya: 16, name: "Distributeur agréé PAINTIRO",     city: "Bab Ezzouar",  address: "Bab Ezzouar, Alger",         type: "distributor", lat: 36.7211,  lng: 3.1819  },
  { id: "alg-3", wilaya: 16, name: "Point de vente PAINTIRO",         city: "Chéraga",      address: "Chéraga, Alger",             type: "store",       lat: 36.7639,  lng: 2.9566  },
  { id: "bli-1", wilaya: 9,  name: "Distributeur agréé PAINTIRO",     city: "Blida",        address: "Centre-ville, Blida",        type: "distributor", lat: 36.4731,  lng: 2.8277  },
  { id: "bou-1", wilaya: 35, name: "Point de vente PAINTIRO",         city: "Boumerdès",    address: "Centre-ville, Boumerdès",    type: "store",       lat: 36.7664,  lng: 3.4777  },
  { id: "tiz-1", wilaya: 15, name: "Distributeur agréé PAINTIRO",     city: "Tizi Ouzou",   address: "Centre-ville, Tizi Ouzou",   type: "distributor", lat: 36.7169,  lng: 4.0458  },
  { id: "bej-1", wilaya: 6,  name: "Point de vente PAINTIRO",         city: "Béjaïa",       address: "Centre-ville, Béjaïa",       type: "store",       lat: 36.7508,  lng: 5.0564  },
  { id: "set-1", wilaya: 19, name: "Distributeur agréé PAINTIRO",     city: "Sétif",        address: "Centre-ville, Sétif",        type: "distributor", lat: 36.1908,  lng: 5.4136  },
  { id: "set-2", wilaya: 19, name: "Point de vente PAINTIRO",         city: "El Eulma",     address: "El Eulma, Sétif",            type: "store",       lat: 36.1538,  lng: 5.6886  },
  { id: "con-1", wilaya: 25, name: "PAINTIRO Showroom Constantine",   city: "Constantine",  address: "Centre-ville, Constantine",  type: "showroom",    lat: 36.3650,  lng: 6.6147  },
  { id: "ann-1", wilaya: 23, name: "Distributeur agréé PAINTIRO",     city: "Annaba",       address: "Centre-ville, Annaba",       type: "distributor", lat: 36.9000,  lng: 7.7667  },
  { id: "bat-1", wilaya: 5,  name: "Point de vente PAINTIRO",         city: "Batna",        address: "Centre-ville, Batna",        type: "store",       lat: 35.5553,  lng: 6.1741  },
  { id: "ora-1", wilaya: 31, name: "PAINTIRO Showroom Oran",          city: "Oran",         address: "Centre-ville, Oran",         type: "showroom",    lat: 35.6969,  lng: -0.6331 },
  { id: "ora-2", wilaya: 31, name: "Distributeur agréé PAINTIRO",     city: "Bir El Djir",  address: "Bir El Djir, Oran",          type: "distributor", lat: 35.7306,  lng: -0.5547 },
  { id: "tle-1", wilaya: 13, name: "Point de vente PAINTIRO",         city: "Tlemcen",      address: "Centre-ville, Tlemcen",      type: "store",       lat: 34.8828,  lng: -1.3156 },
  { id: "chl-1", wilaya: 2,  name: "Distributeur agréé PAINTIRO",     city: "Chlef",        address: "Centre-ville, Chlef",        type: "distributor", lat: 36.1647,  lng: 1.3317  },
  { id: "bis-1", wilaya: 7,  name: "Point de vente PAINTIRO",         city: "Biskra",       address: "Centre-ville, Biskra",       type: "store",       lat: 34.8500,  lng: 5.7333  },
  { id: "gha-1", wilaya: 47, name: "Distributeur agréé PAINTIRO",     city: "Ghardaïa",     address: "Centre-ville, Ghardaïa",     type: "distributor", lat: 32.4903,  lng: 3.6736  },
  { id: "oua-1", wilaya: 30, name: "Point de vente PAINTIRO",         city: "Ouargla",      address: "Centre-ville, Ouargla",      type: "store",       lat: 31.9494,  lng: 5.3242  },
];
