/* Sample content so the Atlas works before the real catalogue is loaded.
   Replace by creating data/catalogue.js (same shape, sets window.CATALOGUE). */
window.CATALOGUE = {
 "site": "https://www.parkertools.co.uk",
 "fetched": "sample data",
 "company": {
  "summary": "ParkerTools is a UK trade supplier of tools, fixings and steel consumables, based in Canterbury, Kent, and part of the ParkerSteel Group. It sells to businesses (builders, engineers, fabricators, workshops) rather than to the general public.",
  "usps": [
   "Trade-focused range of tools, fixings and consumables",
   "Part of the ParkerSteel Group",
   "Based in Canterbury, Kent, serving UK businesses"
  ]
 },
 "categories": [
  {
   "id": "fix",
   "code": "FIX",
   "name": "Fixings",
   "url": "https://www.parkertools.co.uk",
   "icon_hint": "bolt",
   "summary": "Anything used to join, hold or attach one thing to another: anchors, bolts, screws, nuts, washers. Cheap per piece but sold in huge volumes, so the details (size, material, strength) matter.",
   "subcategories": [
    {
     "id": "fix-anchors",
     "category": "fix",
     "name": "Anchors",
     "url": "https://www.parkertools.co.uk",
     "icon_hint": "anchor",
     "what_it_is": "An anchor is a fixing that grips inside a hole drilled in a hard base material such as concrete, brick or block, so you can attach something to it.",
     "used_for": "Fixing items to masonry and concrete: handrails, steel brackets, machinery, shelving, cladding rails and door frames.",
     "who_uses_it": "Builders, steel erectors, fencing and handrail installers, electricians and general contractors.",
     "types": [
      {
       "name": "Expansion (wedge) anchor",
       "note": "Tightening the nut pulls a wedge that expands a clip against the hole wall. Strong; used in solid concrete."
      },
      {
       "name": "Sleeve anchor",
       "note": "A bolt in an expanding sleeve. Good all-rounder for brick, block and concrete."
      },
      {
       "name": "Frame fixing",
       "note": "Long plug and screw for fixing window and door frames through the frame into masonry."
      },
      {
       "name": "Chemical (resin) anchor",
       "note": "A threaded stud set in resin. Highest strength, used for heavy or critical loads and near edges."
      }
     ],
     "key_specs": [
      {
       "spec": "Diameter (e.g. M10)",
       "explain": "The thread size of the bolt. It also sets the drill bit size you need."
      },
      {
       "spec": "Length / embedment depth",
       "explain": "Total length and how deep it sits in the base. Deeper generally means stronger."
      },
      {
       "spec": "Material and finish",
       "explain": "Zinc plated for dry indoor use; A2 or A4 stainless for outdoors or corrosive areas."
      },
      {
       "spec": "Load rating",
       "explain": "The load it can safely carry, which depends on the base material as well as the anchor."
      }
     ],
     "brands": [
      "Fischer",
      "Rawlplug",
      "Hilti"
     ],
     "buyer_tips": [
      "Check the base material before ordering: the same anchor performs very differently in concrete and in hollow block.",
      "Boxes are usually sold in 10, 25 or 50; check the pack size when comparing prices.",
      "Customers often forget to order matching drill bits."
     ],
     "glossary_terms": [
      {
       "term": "Embedment depth",
       "meaning": "How far the anchor goes into the base material."
      },
      {
       "term": "Pull-out load",
       "meaning": "The pulling force an anchor can resist before it comes out."
      },
      {
       "term": "A4 stainless",
       "meaning": "Marine-grade stainless steel that resists corrosion better than A2."
      }
     ],
     "product_count": 310,
     "aliases": [
      "Rawl bolts",
      "Masonry anchors",
      "Through bolts"
     ],
     "ecomm_facets": [
      "Diameter",
      "Length",
      "Material",
      "Anchor type",
      "Brand"
     ],
     "pairs_with": [
      "SDS drill bits",
      "fix-bolts"
     ]
    },
    {
     "id": "fix-bolts",
     "category": "fix",
     "name": "Bolts & Setscrews",
     "url": "https://www.parkertools.co.uk",
     "icon_hint": "bolt",
     "what_it_is": "Bolts and setscrews are threaded metal fasteners with a head, used with a nut or a threaded hole to clamp parts together. A bolt is only partly threaded and used with a nut; a setscrew is threaded right up to the head.",
     "used_for": "Joining steelwork, fixing machinery, assembling frames and general engineering and fabrication.",
     "who_uses_it": "Engineers, fabricators, steel erectors, plant and vehicle maintenance, and builders.",
     "types": [
      {
       "name": "Hex head bolt",
       "note": "Six-sided head tightened with a spanner or socket. The standard choice."
      },
      {
       "name": "Hex head setscrew",
       "note": "Fully threaded; screws into a tapped hole, no nut required."
      },
      {
       "name": "Cup head (carriage) bolt",
       "note": "Domed head with a square neck that stops it turning; common in timber."
      },
      {
       "name": "Socket cap screw",
       "note": "Cylindrical head with a hex socket for an Allen key; neat finish and compact."
      }
     ],
     "key_specs": [
      {
       "spec": "Thread size (M8, M10, M12)",
       "explain": "M means metric; the number is the diameter in mm."
      },
      {
       "spec": "Length",
       "explain": "Measured under the head to the tip, in mm."
      },
      {
       "spec": "Property class (8.8, 10.9)",
       "explain": "A strength grade. 8.8 is standard; 10.9 is stronger. Never mix them up on structural jobs."
      },
      {
       "spec": "Finish",
       "explain": "Zinc plated, hot-dip galvanised, or plain black, depending on rust protection needed."
      }
     ],
     "brands": [
      "Fischer",
      "Bossard"
     ],
     "buyer_tips": [
      "Always check whether the customer needs a bolt (partial thread) or a setscrew (full thread); the names get mixed up.",
      "Order nuts and washers alongside: they are separate lines.",
      "Strength grade is stamped on the head; confirm it before substituting."
     ],
     "glossary_terms": [
      {
       "term": "Pitch",
       "meaning": "The distance between thread ridges. Coarse is the default; fine is for special uses."
      },
      {
       "term": "Property class",
       "meaning": "A number like 8.8 or 10.9 that tells you the bolt's strength."
      },
      {
       "term": "Galvanised",
       "meaning": "Coated in zinc to resist rust."
      }
     ],
     "product_count": 520,
     "aliases": [
      "Hex bolts",
      "Machine screws (setscrews)",
      "HT bolts"
     ],
     "ecomm_facets": [
      "Thread size",
      "Length",
      "Property class",
      "Finish",
      "Head type"
     ],
     "pairs_with": [
      "Nuts and washers",
      "fix-anchors"
     ]
    },
    {
     "id": "fix-cavity",
     "category": "fix",
     "name": "Cavity Fixings",
     "url": "https://www.parkertools.co.uk",
     "icon_hint": "wall",
     "what_it_is": "Cavity fixings are designed for hollow materials such as plasterboard, where there is empty space behind the surface. They spread the load over the back of the board.",
     "used_for": "Hanging shelves, radiators, TVs, cabinets and fittings on plasterboard, stud walls and hollow doors.",
     "who_uses_it": "Dry-liners, joiners, shopfitters, electricians and maintenance teams.",
     "types": [
      {
       "name": "Spring toggle",
       "note": "Wings spring open behind the board. Good for heavier loads."
      },
      {
       "name": "Gravity toggle",
       "note": "A toggle that drops into position behind the board; for vertical walls only."
      },
      {
       "name": "Self-drill plasterboard fixing",
       "note": "Screws straight in without pre-drilling; for light loads."
      },
      {
       "name": "Metal expanding anchor (Rawlplug HI-LO type)",
       "note": "Expands behind the board; medium loads."
      }
     ],
     "key_specs": [
      {
       "spec": "Board thickness range",
       "explain": "Each fixing only works within a stated plasterboard thickness."
      },
      {
       "spec": "Screw size",
       "explain": "The screw or bolt it takes, e.g. M5 or M6."
      },
      {
       "spec": "Maximum load",
       "explain": "Rated load per fixing, which falls sharply in thin or single-layer board."
      }
     ],
     "brands": [
      "Rawlplug",
      "Fischer"
     ],
     "buyer_tips": [
      "Stock mixed-size kits for trade counters.",
      "Ask about the board thickness; it is the most common cause of wrong orders."
     ],
     "glossary_terms": [
      {
       "term": "Plasterboard",
       "meaning": "Sheets of gypsum plaster between paper, used for internal walls and ceilings."
      },
      {
       "term": "Stud wall",
       "meaning": "A timber or metal frame covered with plasterboard, with a hollow cavity inside."
      }
     ],
     "product_count": 140,
     "aliases": [
      "Plasterboard fixings",
      "Hollow wall anchors",
      "Toggles"
     ],
     "ecomm_facets": [
      "Board thickness",
      "Screw size",
      "Fixing type",
      "Brand"
     ],
     "pairs_with": [
      "Screwdriver bits"
     ]
    }
   ],
   "product_count": 1200,
   "brands": [
    "Fischer",
    "Rawlplug",
    "Hilti"
   ]
  },
  {
   "id": "abr",
   "code": "ABR",
   "name": "Abrasives",
   "url": "https://www.parkertools.co.uk",
   "icon_hint": "disc",
   "summary": "Consumables that cut, grind or smooth materials by wearing them away: discs, sanding belts, sheets and wheels. They wear out and are reordered constantly, which makes them a steady repeat-purchase line.",
   "subcategories": [
    {
     "id": "abr-cutting",
     "category": "abr",
     "name": "Cutting Discs",
     "url": "https://www.parkertools.co.uk",
     "icon_hint": "disc",
     "what_it_is": "Thin, bonded abrasive discs that fit an angle grinder and slice through metal, stone or masonry.",
     "used_for": "Cutting steel bars, pipe, sheet and profile; cutting stainless (with the right disc); cutting stone, brick and paving.",
     "who_uses_it": "Fabricators, welders, steel erectors, builders and maintenance engineers.",
     "types": [
      {
       "name": "Metal cutting disc",
       "note": "For steel and general metals. Typically 1 mm thick for fast, clean cuts."
      },
      {
       "name": "Inox (stainless) disc",
       "note": "Made without iron, sulphur or chlorine contamination so stainless does not rust after cutting."
      },
      {
       "name": "Stone / masonry disc",
       "note": "Silicon carbide for brick, concrete and stone."
      },
      {
       "name": "Diamond blade",
       "note": "Diamond-tipped, lasts far longer on masonry; costs more per disc."
      }
     ],
     "key_specs": [
      {
       "spec": "Diameter (115, 125, 230 mm)",
       "explain": "Must match the grinder's guard and size."
      },
      {
       "spec": "Thickness",
       "explain": "Thinner cuts faster with less waste; thicker lasts longer."
      },
      {
       "spec": "Bore (e.g. 22.23 mm)",
       "explain": "The centre hole size; 22.23 mm is standard."
      },
      {
       "spec": "Max speed (RPM)",
       "explain": "The disc must be rated at or above the grinder's speed. A safety limit."
      },
      {
       "spec": "EN 12413 / oSa",
       "explain": "European safety standard for bonded abrasives."
      }
     ],
     "brands": [
      "Norton",
      "Pferd",
      "Flexovit"
     ],
     "buyer_tips": [
      "Discs have a shelf life (usually 3 years); check the date printed on the disc.",
      "Metal and inox discs are not interchangeable; the label colour often tells you which.",
      "Sold in boxes of 10, 25 or 50, so compare price per disc."
     ],
     "glossary_terms": [
      {
       "term": "Bore",
       "meaning": "The hole in the centre of a disc that goes over the grinder's spindle."
      },
      {
       "term": "Inox",
       "meaning": "Short for stainless steel; inox discs are safe to use on it."
      },
      {
       "term": "Angle grinder",
       "meaning": "A handheld power tool with a spinning disc, used for cutting and grinding."
      }
     ],
     "product_count": 210,
     "aliases": [
      "Slitting discs",
      "Cut-off wheels",
      "Thin discs"
     ],
     "ecomm_facets": [
      "Diameter",
      "Thickness",
      "Material suitability",
      "Brand"
     ],
     "pairs_with": [
      "abr-flap",
      "Angle grinders",
      "Safety glasses"
     ]
    },
    {
     "id": "abr-flap",
     "category": "abr",
     "name": "Flap Discs",
     "url": "https://www.parkertools.co.uk",
     "icon_hint": "disc",
     "what_it_is": "Angle-grinder discs made of overlapping abrasive cloth flaps. They grind and finish in a single step, so they are used to blend and smooth metal, such as welds.",
     "used_for": "Removing weld beads, deburring, blending and finishing steel and stainless, and rust removal.",
     "who_uses_it": "Welders, fabricators, metal finishers, vehicle body shops and maintenance workshops.",
     "types": [
      {
       "name": "Zirconia",
       "note": "Tough, long-lasting; the all-round choice for steel."
      },
      {
       "name": "Ceramic",
       "note": "Premium and aggressive; stays sharp in heavy grinding and on stainless."
      },
      {
       "name": "Aluminium oxide",
       "note": "Economy option for light work."
      },
      {
       "name": "Flat (type 27) and conical (type 29)",
       "note": "Flat for edges and flat faces; conical for aggressive work at an angle."
      }
     ],
     "key_specs": [
      {
       "spec": "Grit (40, 60, 80, 120)",
       "explain": "Lower number is coarser and removes more material; higher is finer."
      },
      {
       "spec": "Diameter",
       "explain": "115 mm and 125 mm are the most common sizes."
      },
      {
       "spec": "Abrasive grain",
       "explain": "Zirconia, ceramic or aluminium oxide; this sets the price and life."
      },
      {
       "spec": "Backing",
       "explain": "Fibreglass backing is the standard; plastic is lighter and cooler."
      }
     ],
     "brands": [
      "Norton",
      "Pferd",
      "3M"
     ],
     "buyer_tips": [
      "Grit 40 and 60 are the best-sellers; stock these deepest.",
      "Premium discs cost more but can last several times longer, so compare cost per job.",
      "Ask whether it is for stainless; use a stainless-safe disc."
     ],
     "glossary_terms": [
      {
       "term": "Grit",
       "meaning": "The coarseness of the abrasive. Low number is rough, high number is fine."
      },
      {
       "term": "Deburring",
       "meaning": "Removing the sharp rough edge left after cutting metal."
      },
      {
       "term": "Type 27 / Type 29",
       "meaning": "Disc shapes: 27 is flat, 29 is conical (angled)."
      }
     ],
     "product_count": 260,
     "aliases": [
      "Flap wheels",
      "Sanding flaps",
      "Zirconia flaps"
     ],
     "ecomm_facets": [
      "Diameter",
      "Grit",
      "Grain type",
      "Disc shape",
      "Brand"
     ],
     "pairs_with": [
      "abr-cutting",
      "Angle grinders"
     ]
    }
   ],
   "product_count": 640,
   "brands": [
    "Norton",
    "Pferd",
    "3M",
    "Flexovit"
   ]
  }
 ],
 "trades": [
  {
   "name": "Builders & Contractors",
   "code": "BLD",
   "url": "https://www.parkertools.co.uk",
   "relevant_category_ids": [
    "fix",
    "abr"
   ],
   "plain_note": "Buy anchors and cavity fixings by the box, and cutting discs for masonry."
  },
  {
   "name": "Steel Fabricators & Welders",
   "code": "FAB",
   "url": "https://www.parkertools.co.uk",
   "relevant_category_ids": [
    "fix",
    "abr"
   ],
   "plain_note": "Heavy users of bolts, cutting discs and flap discs."
  },
  {
   "name": "Electricians",
   "code": "ELE",
   "url": "https://www.parkertools.co.uk",
   "relevant_category_ids": [
    "fix"
   ],
   "plain_note": "Need cavity fixings and anchors for fitting boxes and containment."
  }
 ],
 "brands": [
  {
   "name": "Fischer",
   "known_for": "German maker of anchors and fixings, strong in chemical anchors.",
   "category_ids": [
    "fix"
   ]
  },
  {
   "name": "Rawlplug",
   "known_for": "Long-established wall plug and fixings brand, strong in cavity fixings.",
   "category_ids": [
    "fix"
   ]
  },
  {
   "name": "Hilti",
   "known_for": "Premium construction fixings and tools for professionals.",
   "category_ids": [
    "fix"
   ]
  },
  {
   "name": "Norton",
   "known_for": "Major abrasives brand (part of Saint-Gobain) with discs for metal and stone.",
   "category_ids": [
    "abr"
   ]
  },
  {
   "name": "Pferd",
   "known_for": "German abrasives and tools brand, popular for premium flap and cutting discs.",
   "category_ids": [
    "abr"
   ]
  },
  {
   "name": "3M",
   "known_for": "Industrial abrasives and finishing products.",
   "category_ids": [
    "abr"
   ]
  }
 ],
 "uk_essentials": [
  {
   "id": "uk-vat",
   "title": "VAT on trade sales",
   "summary": "Trade customers expect prices shown ex-VAT, with VAT added at the standard rate at checkout.",
   "items": [
    {
     "label": "Ex-VAT vs inc-VAT prices",
     "detail": "Show both clearly. Trade buyers compare ex-VAT; consumers see inc-VAT.",
     "trap": "Mixing the two in feeds or comparisons makes prices look 20% wrong."
    },
    {
     "label": "VAT number",
     "detail": "Business customers may supply a VAT number for their records."
    }
   ]
  },
  {
   "id": "uk-ce-ukca",
   "title": "CE and UKCA marking",
   "summary": "Many products carry a safety mark showing they meet legal requirements for sale in Great Britain.",
   "items": [
    {
     "label": "UKCA",
     "detail": "The UK conformity mark used in Great Britain."
    },
    {
     "label": "CE",
     "detail": "The EU mark; still accepted in Great Britain for many product types.",
     "trap": "Rules vary by product type and change over time; confirm with the supplier before listing."
    }
   ]
  },
  {
   "id": "uk-hazmat",
   "title": "Shipping and hazardous goods",
   "summary": "Some items (aerosols, adhesives, resins) are classed as dangerous goods and cannot go in a normal parcel.",
   "items": [
    {
     "label": "Chemical anchors and resins",
     "detail": "Cartridges may need special shipping.",
     "trap": "Sending them with a standard carrier service can get a parcel refused."
    },
    {
     "label": "Heavy items",
     "detail": "Boxes of bolts are heavy; check carrier weight limits and pallet rules."
    }
   ]
  }
 ]
};
