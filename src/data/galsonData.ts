export const MEDIA = {
  heroSedan: '/src/assets/images/hero_sports_sedan_studio_1798403020469.jpg',
  workshopInterior: '/src/assets/images/workshop_interior_modern_1798403020965.jpg',
  engineDiagnostics: '/src/assets/images/technician_engine_diagnostics_1798403022056.jpg',
  brakeSuspension: '/src/assets/images/precision_brake_suspension_1798403023494.jpg',
  collisionBefore: '/src/assets/images/collision_before_matched_1798405631872.jpg',
  collisionAfter: '/src/assets/images/collision_after_restored_1798403023711.jpg',
  transmissionBay: '/src/assets/images/svc_transmission_bay_1798403753898.jpg',
  wheelAlignment: '/src/assets/images/svc_wheel_alignment_1798403754843.jpg',
  electricalBattery: '/src/assets/images/svc_electrical_battery_1798403754690.jpg',
  acCooling: '/src/assets/images/svc_ac_cooling_1798403756165.jpg',
  detailingPolish: '/src/assets/images/svc_detailing_polish_1798403755936.jpg',
  fleetVans: '/src/assets/images/svc_fleet_vans_1798403756708.jpg',
  studioOverview: '/src/assets/images/studio_real_overview_1798404122590.jpg',
  studioEngine: '/src/assets/images/studio_real_engine_1798404125178.jpg',
  studioBrakes: '/src/assets/images/studio_real_brakes_1798404125707.jpg',
  studioSuspension: '/src/assets/images/studio_real_suspension_1798404126297.jpg',
  studioWheels: '/src/assets/images/studio_real_wheels_1798404126889.jpg',
  studioBody: '/src/assets/images/studio_real_body_1798404127048.jpg',
} as const;

export const BUSINESS = {
  name: 'Galson Auto & Body',
  shortName: 'Galson',
  tagline: 'Precision Automotive Repair & Collision Restoration',
  foundedYear: 1993,
  president: 'Harjit Galhotra',
  bbbSince: 1998,
  bbbRating: 'A+',
  street: '12900 Cypress North Houston Rd',
  cityStateZip: 'Cypress, TX 77429',
  fullAddress: '12900 Cypress North Houston Rd, Cypress, TX 77429',
  phoneDisplay: '281-469-6432',
  phoneHref: 'tel:+12814696432',
  altPhoneDisplay: '281-469-9466',
  email: 'info@galsonauto.com',
  emailHref: 'mailto:info@galsonauto.com',
  website: 'https://www.galsonauto.com/',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Galson+Auto+%26+Body+12900+Cypress+North+Houston+Rd+Cypress+TX+77429',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=12900%20Cypress%20North%20Houston%20Rd%2C%20Cypress%2C%20TX%2077429&t=&z=14&ie=UTF8&iwloc=&output=embed',
  serviceAreas: [
    'Cypress, TX',
    'Northwest Houston',
    'Bridgeland',
    'Copperfield',
    'Jersey Village',
    'Tomball',
    'Fairbanks',
  ],
  hours: [
    {day: 'Monday – Friday', auto: '8:00 AM – 6:00 PM', body: '8:00 AM – 6:00 PM (12–1 PM lunch)'},
    {day: 'Saturday', auto: '8:00 AM – 12:00 PM', body: '9:00 AM – 12:00 PM'},
    {day: 'Sunday', auto: 'Closed', body: 'Closed'},
  ],
  conveniences: [
    'Complimentary local shuttle within 10 miles',
    'Enterprise rental car coordination on site',
    'Direct insurance claim coordination',
    'Waiting lounge with Wi-Fi, charging stations & coffee',
  ],
} as const;

export type ServiceIconKey =
  | 'engine'
  | 'brakes'
  | 'transmission'
  | 'suspension'
  | 'tires'
  | 'battery'
  | 'diagnostics'
  | 'ac'
  | 'collision'
  | 'paint'
  | 'towing'
  | 'fleet'
  | 'inspection'
  | 'booking';

export type ServiceCategory = 'mechanical' | 'collision' | 'fleet-support';

export interface AutomotiveService {
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  category: ServiceCategory;
  categoryLabel: string;
  icon: ServiceIconKey;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  summary: string;
  description: string;
  highlights: string[];
  signs: string[];
  process: {step: string; detail: string}[];
  featuredSpan?: 'wide' | 'tall' | 'standard';
  schematicType?: 'drivetrain' | 'electrical' | 'thermal' | 'finish' | 'glass' | 'fleet' | 'inspection' | 'tow' | 'oil';
}

export const SERVICES: AutomotiveService[] = [
  {
    slug: 'general-auto-repair',
    index: '01',
    title: 'General Auto Repair',
    shortTitle: 'General Repair',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    icon: 'engine',
    image: MEDIA.workshopInterior,
    imageAlt: 'General auto repair service bays and hydraulic lifts in Cypress TX at Galson Auto & Body',
    summary: 'Complete bumper-to-bumper mechanical care for foreign and domestic vehicles.',
    description:
      'From belt and hose replacements to complex drivability concerns, our ASE-certified technicians service domestic, Asian, and European vehicles in Cypress, TX using calibrated shop equipment and clear repair estimates before work begins.',
    highlights: [
      'Foreign & domestic vehicle coverage',
      'Written repair estimates prior to service',
      'Quality OEM-equivalent and factory components',
      'Digital inspection notes and clear explanation',
    ],
    signs: [
      'Unusual knocking, squealing, or rattling noises',
      'Fluid spots beneath the parked vehicle',
      'Reduced fuel economy or sluggish acceleration',
      'Dashboard warning indicators remaining illuminated',
    ],
    process: [
      {step: 'Initial Consultation', detail: 'Review your vehicle symptoms, mileage history, and driving conditions.'},
      {step: 'Precision Inspection', detail: 'Technician performs targeted mechanical inspection and road verification.'},
      {step: 'Transparent Approval', detail: 'You receive clear recommendations prioritized by safety and urgency.'},
      {step: 'Repair & Quality Check', detail: 'Certified repair followed by post-service inspection and road test.'},
    ],
    featuredSpan: 'wide',
  },
  {
    slug: 'engine-diagnostics',
    index: '02',
    title: 'Engine Diagnostics',
    shortTitle: 'Diagnostics',
    icon: 'diagnostics',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.engineDiagnostics,
    imageAlt: 'ASE-certified technician performing check engine light diagnostics in Cypress TX',
    summary: 'Check engine light troubleshooting, sensor testing, and root-cause fault analysis.',
    description:
      'Modern vehicles rely on networked control modules and dozens of precision sensors. We go beyond simple code reads to isolate root causes accurately—saving Cypress and Northwest Houston drivers from unnecessary part replacements.',
    highlights: [
      'Check engine light & MIL diagnostics',
      'Live data stream and waveform analysis',
      'Ignition, fuel delivery & emissions testing',
      'No-guesswork root-cause troubleshooting',
    ],
    signs: [
      'Steady or flashing check engine light',
      'Rough idling, hesitation, or hard cold starts',
      'Sudden loss of power or stalling',
      'Failed emissions readiness check',
    ],
    process: [
      {step: 'Module Scan', detail: 'Full-vehicle diagnostic scan retrieves active, pending, and freeze-frame codes.'},
      {step: 'Circuit & Sensor Testing', detail: 'Direct multimeter and pressure tests confirm the failing component.'},
      {step: 'Root-Cause Plan', detail: 'Clear explanation of findings and targeted repair options.'},
      {step: 'Verification Drive', detail: 'Clear codes, verify live trim values, and confirm smooth operation.'},
    ],
    featuredSpan: 'tall',
  },
  {
    slug: 'brake-system-repair',
    index: '03',
    title: 'Brake System Repair',
    shortTitle: 'Brakes',
    icon: 'brakes',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.brakeSuspension,
    imageAlt: 'Cross-drilled steel brake rotor and multi-piston caliper brake repair service in Cypress TX',
    summary: 'Pads, rotors, calipers, brake lines, and hydraulic fluid flushes.',
    description:
      'Braking performance is your most critical safety margin. We inspect friction thickness, rotor runout, caliper slide operation, ABS sensors, and hydraulic fluid condition to restore crisp, quiet stopping power.',
    highlights: [
      'Brake pad & rotor replacement or resurfacing',
      'Caliper, master cylinder & hydraulic line service',
      'ABS sensor and traction control troubleshooting',
      'DOT-compliant brake fluid exchange',
    ],
    signs: [
      'High-pitched squealing or metallic grinding when braking',
      'Steering wheel vibration or pedal pulsation at highway speeds',
      'Soft, spongy, or sinking brake pedal feel',
      'Vehicle pulling to one side under braking',
    ],
    process: [
      {step: 'Friction & Rotor Check', detail: 'Measure pad depth, rotor thickness, and inspect calipers for leaks.'},
      {step: 'Hydraulic Evaluation', detail: 'Test brake fluid moisture content and hose integrity.'},
      {step: 'Precision Assembly', detail: 'Install matched hardware, lubricate slide pins, and torque wheels to spec.'},
      {step: 'Bed-In Road Test', detail: 'Verify balanced stopping response, pedal height, and quiet operation.'},
    ],
  },
  {
    slug: 'transmission-services',
    index: '04',
    title: 'Transmission Services',
    shortTitle: 'Transmission',
    icon: 'transmission',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.transmissionBay,
    imageAlt: 'Precision automatic transmission planetary gear assembly on stainless steel workbench in Cypress TX',
    schematicType: 'drivetrain',
    summary: 'Fluid exchanges, filter service, shift diagnostics, and transmission repair.',
    description:
      'Smooth power delivery depends on clean fluid, accurate hydraulic pressure, and calibrated shift electronics. We perform manufacturer-aligned fluid services and full transmission diagnostics for automatic and manual gearboxes.',
    highlights: [
      'Transmission fluid & filter exchanges',
      'Shift solenoid and valve body diagnostics',
      'Leak detection for pan gaskets & output seals',
      'Complete repair and replacement options',
    ],
    signs: [
      'Delayed engagement when shifting into Drive or Reverse',
      'Harsh slamming or slipping between gears',
      'Dark or burnt-smelling transmission fluid',
      'Transmission warning message on the instrument cluster',
    ],
    process: [
      {step: 'Fluid Condition Analysis', detail: 'Inspect fluid color, level, odor, and particulate residue.'},
      {step: 'Electronic & Road Test', detail: 'Monitor line pressure and shift timing during load testing.'},
      {step: 'Service or Repair', detail: 'Perform scheduled fluid exchange or targeted internal repair.'},
      {step: 'Adaptive Check', detail: 'Confirm clean upshifts, downshifts, and leak-free operation.'},
    ],
  },
  {
    slug: 'suspension-steering',
    index: '05',
    title: 'Suspension & Steering',
    shortTitle: 'Suspension',
    icon: 'suspension',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.brakeSuspension,
    imageAlt: 'Coilover suspension spring and machined control arms inspected at Galson Auto & Body',
    imagePosition: 'left center',
    schematicType: 'drivetrain',
    summary: 'Struts, shocks, control arms, tie rods, ball joints, and power steering.',
    description:
      'Precision steering geometry and healthy damping keep tires planted over Houston and Cypress roads. We replace worn struts, bushings, bearings, and steering racks to restore factory composure.',
    highlights: [
      'Shocks, struts & coilover assemblies',
      'Control arms, bushings & ball joints',
      'Tie rods, sway bar links & wheel bearings',
      'Hydraulic & electric power steering service',
    ],
    signs: [
      'Clunking or creaking over bumps and driveways',
      'Excessive body roll or nose-dive when stopping',
      'Loose, wandering, or off-center steering wheel',
      'Uneven inner or outer shoulder tire wear',
    ],
    process: [
      {step: 'Underbody Inspection', detail: 'Lift vehicle to test ball joints, bearings, and bushings under load.'},
      {step: 'Damper & Leak Check', detail: 'Inspect strut seals, springs, and steering rack boots.'},
      {step: 'Component Replacement', detail: 'Fit precision steering and suspension parts to factory torque.'},
      {step: 'Alignment Pairing', detail: 'Verify steering angle and recommend wheel alignment after replacement.'},
    ],
  },
  {
    slug: 'tires-wheel-alignment',
    index: '06',
    title: 'Tires & Wheel Alignment',
    shortTitle: 'Alignment',
    icon: 'tires',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.wheelAlignment,
    imageAlt: 'Four-wheel laser wheel alignment bay and forged alloy wheel service in Cypress TX',
    schematicType: 'inspection',
    summary: 'Precision wheel alignment, balancing, rotations, and tire replacement.',
    description:
      'Even a slight camber or toe misalignment rapidly shortens tire life and reduces highway stability. Our alignment bay resets suspension angles accurately so your vehicle tracks straight and true.',
    highlights: [
      'Two-wheel and four-wheel precision alignments',
      'Tire mounting, balancing & flat repairs',
      'Scheduled tire rotation & tread-depth checks',
      'TPMS sensor diagnostics and replacement',
    ],
    signs: [
      'Vehicle drifts right or left on flat roads',
      'Steering wheel sits crooked while driving straight',
      'Feathering or cupping across tire tread blocks',
      'Vibration felt through the floor or steering wheel',
    ],
    process: [
      {step: 'Pre-Alignment Check', detail: 'Confirm tire pressures and inspect steering linkage for play.'},
      {step: 'Baseline Measurement', detail: 'Capture current camber, caster, and toe angles.'},
      {step: 'Precision Adjustment', detail: 'Dial in angles to OEM specifications.'},
      {step: 'Final Printout & Drive', detail: 'Review before/after measurements and confirm centered steering.'},
    ],
  },
  {
    slug: 'electrical-system-repair',
    index: '07',
    title: 'Electrical System Repair',
    shortTitle: 'Electrical',
    icon: 'battery',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.electricalBattery,
    imageAlt: 'Automotive battery testing and electrical wiring diagnostics with multimeter probes',
    schematicType: 'electrical',
    summary: 'Batteries, alternators, starters, wiring diagnostics, and parasitic drains.',
    description:
      'From dead-battery mysteries to failing alternators and lighting faults, our technicians trace electrical issues systematically with load testers and wiring schematics.',
    highlights: [
      'Battery testing, replacement & terminal care',
      'Alternator & starter motor diagnostics',
      'Parasitic draw hunting and wiring repair',
      'Power windows, lighting & sensor circuits',
    ],
    signs: [
      'Slow engine cranking or clicking on startup',
      'Dimming headlights or flickering cabin electronics',
      'Battery repeatedly draining overnight',
      'Battery warning indicator glowing on the dash',
    ],
    process: [
      {step: 'Load & Ripple Test', detail: 'Measure battery cold-cranking amps and alternator output.'},
      {step: 'Circuit Tracing', detail: 'Isolate open grounds, shorts, or active parasitic draws.'},
      {step: 'Clean Repair', detail: 'Restore damaged connectors, harnesses, or charging units.'},
      {step: 'System Verification', detail: 'Confirm stable charging voltage under full electrical load.'},
    ],
  },
  {
    slug: 'ac-cooling-system',
    index: '08',
    title: 'AC & Cooling System',
    shortTitle: 'AC & Cooling',
    icon: 'ac',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.acCooling,
    imageAlt: 'Auto AC manifold pressure gauges and aluminum radiator cooling system service in Cypress TX',
    schematicType: 'thermal',
    summary: 'Texas-ready AC repair, refrigerant service, radiators, and engine cooling.',
    description:
      'Texas summers push both cabin air conditioning and engine cooling systems to their limit. We diagnose leaks, compressors, condensers, water pumps, and thermostats to keep you cool and protect your engine.',
    highlights: [
      'AC performance diagnostics & leak detection',
      'Compressor, condenser & evaporator repair',
      'Radiator, thermostat & water pump service',
      'Coolant system pressure tests and flushes',
    ],
    signs: [
      'Warm or humid air blowing from AC vents',
      'Rising engine temperature gauge in traffic',
      'Sweet coolant smell or visible green/orange puddles',
      'Loud grinding when AC compressor engages',
    ],
    process: [
      {step: 'Pressure & Vent Check', detail: 'Read high/low manifold pressures and vent discharge temperatures.'},
      {step: 'UV & Leak Inspection', detail: 'Inspect hoses, seals, radiators, and heater cores.'},
      {step: 'Precision Recharge/Repair', detail: 'Replace worn components and evacuate/charge to exact weight.'},
      {step: 'Heat-Soak Test', detail: 'Confirm steady cooling performance under operating heat.'},
    ],
  },
  {
    slug: 'oil-changes-maintenance',
    index: '09',
    title: 'Oil Changes & Maintenance',
    shortTitle: 'Maintenance',
    icon: 'engine',
    category: 'mechanical',
    categoryLabel: 'Mechanical Care',
    image: MEDIA.engineDiagnostics,
    imageAlt: 'Routine oil change and factory milestone maintenance inside Galson Cypress TX bay',
    imagePosition: 'right bottom',
    schematicType: 'oil',
    summary: 'Factory 20k–120k milestone maintenance, synthetic oil changes, and tune-ups.',
    description:
      'Preventive maintenance protects engine longevity and resale value. We follow manufacturer intervals from 20,000 through 120,000 miles with proper-viscosity oils, filters, and multi-point checks.',
    highlights: [
      'Conventional, blend & full-synthetic oil service',
      '20k–120k mile factory maintenance intervals',
      'Air, cabin & fuel filter replacements',
      'Fluid top-offs, belt & battery inspection',
    ],
    signs: [
      'Approaching mileage or dashboard maintenance reminder',
      'Six months or more since last oil exchange',
      'Noticeable darkening or low dipstick level',
      'Preparing for a long highway trip or seasonal shift',
    ],
    process: [
      {step: 'Spec Check', detail: 'Verify manufacturer oil viscosity, capacity, and milestone items.'},
      {step: 'Drain & Replace', detail: 'Install fresh oil, quality filter, and crush washer.'},
      {step: 'Multi-Point Lookover', detail: 'Check belts, hoses, wipers, lights, tires, and fluids.'},
      {step: 'Reminder Reset', detail: 'Reset maintenance monitor and document service history.'},
    ],
  },
  {
    slug: 'collision-repair',
    index: '10',
    title: 'Collision Repair',
    shortTitle: 'Collision',
    icon: 'collision',
    category: 'collision',
    categoryLabel: 'Auto Body & Paint',
    image: MEDIA.collisionBefore,
    imageAlt: 'Collision repair prep bay in Cypress TX assessing front fender and bumper damage',
    summary: 'Complete structural, frame, and body panel restoration under one roof.',
    description:
      'Because Galson combines full mechanical and collision capabilities under one roof, post-accident alignment, suspension damage, airbags, and body panels are restored together without bouncing between shops.',
    highlights: [
      'Complete collision & frame repair',
      'Direct insurance claim coordination',
      'OEM-standard panel alignment & fitment',
      'Mechanical & body restoration in one facility',
    ],
    signs: [
      'Dented fenders, quarter panels, doors, or bumpers',
      'Uneven gaps between hood, trunk, or door edges',
      'Post-accident steering pull or warning lights',
      'Cracked grille, lighting housings, or trim mounts',
    ],
    process: [
      {step: 'Damage Blueprint', detail: 'Thorough exterior and hidden structural assessment with documentation.'},
      {step: 'Insurance Coordination', detail: 'Work directly with your carrier to streamline approvals.'},
      {step: 'Body & Frame Craft', detail: 'Straighten, repair, or replace panels and verify structural dimensions.'},
      {step: 'Final Assembly & QC', detail: 'Reinstall trim, test sensors, wash, and inspect in bright light.'},
    ],
    featuredSpan: 'wide',
  },
  {
    slug: 'automotive-painting',
    index: '11',
    title: 'Automotive Painting',
    shortTitle: 'Painting',
    icon: 'paint',
    category: 'collision',
    categoryLabel: 'Auto Body & Paint',
    image: MEDIA.collisionAfter,
    imageAlt: 'Downdraft automotive paint booth using eco-friendly water-borne PPG paint in Cypress TX',
    summary: 'Eco-friendly water-borne PPG paint system and precision downdraft booth finishes.',
    description:
      'Our refinish specialists use eco-friendly water-borne PPG paint systems matched precisely to your vehicle code and blended seamlessly across adjacent panels for an undetectable factory-grade luster.',
    highlights: [
      'Eco-friendly water-borne PPG paint technology',
      'Computer-assisted color matching & blending',
      'Clean downdraft booth curing environment',
      'Clearcoat refinishing, custom & vintage restoration',
    ],
    signs: [
      'Faded, peeling, or oxidized clearcoat panels',
      'Scratches, rock chips, or mismatched previous repairs',
      'Replaced bumper or fender requiring factory finish',
      'Desire for custom wheel, caliper, or restoration paint',
    ],
    process: [
      {step: 'Surface Preparation', detail: 'Clean, feather-sand, mask, and prime panels for proper adhesion.'},
      {step: 'PPG Color Calibration', detail: 'Mix eco-friendly water-borne basecoat tailored to exact paint code.'},
      {step: 'Booth Application', detail: 'Apply controlled coats and clearcoat inside the downdraft booth.'},
      {step: 'Cure & Polish', detail: 'Bake to spec, inspect reflectivity, and wet-sand/buff as needed.'},
    ],
    featuredSpan: 'wide',
  },
  {
    slug: 'vehicle-detailing',
    index: '12',
    title: 'Vehicle Detailing',
    shortTitle: 'Detailing',
    icon: 'paint',
    category: 'collision',
    categoryLabel: 'Auto Body & Paint',
    image: MEDIA.detailingPolish,
    imageAlt: 'Dual-action rotary machine polishing dark metallic sedan hood at Galson detailing studio',
    schematicType: 'finish',
    summary: 'Exterior polishing, headlight restoration, bedliners, and protective detailing.',
    description:
      'Preserve your finish inside and out. Alongside full collision restoration, Galson offers machine polishing, headlight lens restoration, caliper and wheel painting, and Rhino Linings spray-on bedliners.',
    highlights: [
      'Paint correction & high-gloss machine polishing',
      'Cloudy headlight restoration for night visibility',
      'Rhino Linings spray-on truck bedliners',
      'Custom wheel & brake caliper painting',
    ],
    signs: [
      'Swirl marks, light surface scuffs, or dull paint',
      'Yellowed or hazy headlight lenses',
      'Scratched or exposed truck bed paint',
      'Preparing a vehicle for resale or post-repair pickup',
    ],
    process: [
      {step: 'Decontamination Wash', detail: 'Thorough exterior wash and surface preparation.'},
      {step: 'Surface Restoration', detail: 'Targeted polishing, lens sanding, or bedliner prep.'},
      {step: 'Protective Finish', detail: 'Apply sealants, clearcoat protection, or coating.'},
      {step: 'Studio Inspection', detail: 'Check uniformity under direct LED inspection lights.'},
    ],
  },
  {
    slug: 'windshield-services',
    index: '13',
    title: 'Windshield Services',
    shortTitle: 'Glass & Windshield',
    icon: 'collision',
    category: 'collision',
    categoryLabel: 'Auto Body & Paint',
    image: MEDIA.heroSedan,
    imageAlt: 'Luxury sedan windshield glass and structural frame sealing service in Cypress TX',
    imagePosition: '62% 38%',
    schematicType: 'glass',
    summary: 'Windshield and automotive window glass replacement coordinated on site.',
    description:
      'Cracked windshields weaken structural roof strength and obstruct visibility. We replace windshields and side or rear glass cleanly using proper urethane bonding and careful weatherstrip seating.',
    highlights: [
      'Windshield & side window glass replacement',
      'OEM-quality laminated & tempered safety glass',
      'Clean urethane sealing against leaks & wind noise',
      'Can be bundled seamlessly with collision repair',
    ],
    signs: [
      'Spreading cracks or star chips in driver sightlines',
      'Wind whistling or water intrusion along glass edges',
      'Damaged door glass or rear defroster window',
      'Inspection rejection due to compromised glass',
    ],
    process: [
      {step: 'Glass Verification', detail: 'Match correct tint, rain sensor, and trim specifications.'},
      {step: 'Safe Removal', detail: 'Protect paint and dash surfaces during glass removal.'},
      {step: 'Precision Bonding', detail: 'Apply primer and structural adhesive for exact fitment.'},
      {step: 'Leak & Cure Check', detail: 'Allow recommended cure time and verify crisp sealing.'},
    ],
  },
  {
    slug: 'fleet-maintenance',
    index: '14',
    title: 'Fleet Maintenance',
    shortTitle: 'Fleet Care',
    icon: 'fleet',
    category: 'fleet-support',
    categoryLabel: 'Fleet & Support',
    image: MEDIA.fleetVans,
    imageAlt: 'Commercial fleet service vans parked inside Cypress TX maintenance bay at Galson Auto & Body',
    schematicType: 'fleet',
    summary: 'Preventive care, mechanical & body repairs, and downtime reduction for business fleets.',
    description:
      'Keep your service vans, trucks, and executive vehicles earning on schedule. Our fleet program pairs scheduled preventive maintenance with priority mechanical and collision service under one account.',
    highlights: [
      'Preventive maintenance interval planning',
      'Single-vendor mechanical & collision care',
      'Consolidated service history documentation',
      'Dedicated account support & flexible coordination',
    ],
    signs: [
      'Managing multiple commercial vehicles or service vans',
      'Recurring downtime disrupting customer schedules',
      'Split billing across separate mechanic and body shops',
      'Need for organized maintenance logs per VIN',
    ],
    process: [
      {step: 'Fleet Assessment', detail: 'Catalog vehicle mix, annual mileage, and service schedules.'},
      {step: 'Maintenance Calendar', detail: 'Set proactive PM intervals to catch issues early.'},
      {step: 'Priority Execution', detail: 'Streamlined approvals and coordinated bay turnaround.'},
      {step: 'Service Reporting', detail: 'Track repairs and recurring maintenance across your vehicles.'},
    ],
  },
  {
    slug: 'state-inspection',
    index: '15',
    title: 'State Inspection',
    shortTitle: 'Inspection',
    icon: 'inspection',
    category: 'fleet-support',
    categoryLabel: 'Fleet & Support',
    image: MEDIA.wheelAlignment,
    imageAlt: 'Texas state vehicle safety and emissions inspection lane in Cypress TX',
    imagePosition: 'right center',
    schematicType: 'inspection',
    summary: 'Thorough Texas vehicle inspection and emissions readiness checks.',
    description:
      'Stay road-legal and safe with efficient inspection checks covering braking, lighting, tires, steering components, and onboard diagnostics readiness—with repairs handled right here if anything needs attention.',
    highlights: [
      'Safety & emissions inspection services',
      'Quick check of lighting, wipers, tires & brakes',
      'On-site repairs if an item requires correction',
      'Convenient Cypress location off Cypress North Houston Rd',
    ],
    signs: [
      'Annual registration renewal window approaching',
      'Check engine light or readiness concerns before testing',
      'Worn wiper blades, bulbs, or tire tread',
      'New vehicle transferred into Harris County',
    ],
    process: [
      {step: 'Check-In', detail: 'Bring current proof of insurance and vehicle keys.'},
      {step: 'Systems Verification', detail: 'Inspect safety items and OBD readiness status.'},
      {step: 'Immediate Feedback', detail: 'Fast pass report or clear note on any needed correction.'},
      {step: 'Road-Ready Release', detail: 'Documentation provided promptly for registration renewal.'},
    ],
  },
  {
    slug: 'towing-roadside',
    index: '16',
    title: 'Towing & Roadside Assistance',
    shortTitle: '24/7 Towing',
    icon: 'towing',
    category: 'fleet-support',
    categoryLabel: 'Fleet & Support',
    image: MEDIA.workshopInterior,
    imageAlt: '24/7 towing recovery directly into Galson Auto & Body Cypress TX service facility',
    imagePosition: 'right center',
    schematicType: 'tow',
    summary: '24/7 towing assistance directly to our Cypress mechanical or body shop.',
    description:
      'Breakdowns and accidents rarely happen during business hours. Our 24/7 towing coordination brings your vehicle directly to Galson Auto & Body so diagnosis or collision estimation starts the next business morning.',
    highlights: [
      '24/7 towing assistance dispatch',
      'Direct delivery to mechanical or collision bay',
      'Complimentary local shuttle within 10 miles',
      'Enterprise rental coordination during repairs',
    ],
    signs: [
      'Vehicle unsafe to drive after a collision',
      'Overheating engine or sudden mechanical breakdown',
      'No-start condition away from home',
      'Severe tire or suspension damage',
    ],
    process: [
      {step: 'Call Dispatch', detail: 'Reach Galson at 281-469-6432 for 24/7 towing coordination.'},
      {step: 'Safe Recovery', detail: 'Vehicle is towed carefully to our Cypress North Houston Rd facility.'},
      {step: 'Intake Check-In', detail: 'Service advisor contacts you with diagnostic or body review.'},
      {step: 'Mobility Support', detail: 'Shuttle or Enterprise rental assistance arranged if needed.'},
    ],
  },
];

export const WHY_GALSON = [
  {
    index: '01',
    title: 'Family-Owned Since 1993',
    description:
      'Serving Cypress and Northwest Houston under continuous family leadership since 1993, with an A+ Better Business Bureau rating since 1998.',
    icon: 'booking' as ServiceIconKey,
  },
  {
    index: '02',
    title: 'ASE-Certified Technicians',
    description:
      'Trained mechanical and collision specialists servicing both foreign and domestic cars, SUVs, and commercial trucks.',
    icon: 'engine' as ServiceIconKey,
  },
  {
    index: '03',
    title: 'Advanced Diagnostic Equipment',
    description:
      'Modern computer diagnostics, electrical tracing, and alignment equipment pinpoint root causes instead of guessing with parts.',
    icon: 'diagnostics' as ServiceIconKey,
  },
  {
    index: '04',
    title: 'Mechanical & Collision Under One Roof',
    description:
      'One trusted facility handles engine repair, alignments, frame straightening, and eco-friendly water-borne PPG paint refinishing.',
    icon: 'collision' as ServiceIconKey,
  },
  {
    index: '05',
    title: '24/7 Towing Assistance',
    description:
      'Round-the-clock towing coordination gets stranded or collision-damaged vehicles straight into our secure Cypress service bays.',
    icon: 'towing' as ServiceIconKey,
  },
  {
    index: '06',
    title: 'Customer-Focused Service',
    description:
      'Complimentary shuttle within 10 miles, Enterprise rental coordination, insurance claim assistance, and a Wi-Fi lounge with coffee.',
    icon: 'fleet' as ServiceIconKey,
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Great service and the communication was the best ever — my car rides like new. I highly recommend Galson Auto & Body Shop if you want your car running at its best.',
    author: 'Tonnica Green',
    context: 'Verified Customer Review · Galson Auto & Body',
  },
  {
    quote:
      'Very professional, on point and will most definitely work with you! Most importantly they will not take advantage of you by any means!',
    author: 'John Julius Johnson',
    context: 'Verified Customer Review · Galson Auto & Body',
  },
  {
    quote:
      'I’ve been going to Galson as far back as I can remember and they will always be my trusted source for car care. Have used both auto and body shop, everyone is so kind and work is always good.',
    author: 'Jennifer Uherek',
    context: 'Verified Customer Review · Auto & Body Shop',
  },
];

export const FLEET_BENEFITS = [
  {
    title: 'Preventive Maintenance',
    description: 'Scheduled 20k–120k milestone servicing, oil changes, tires, and inspections to prevent costly breakdowns.',
    icon: 'inspection' as ServiceIconKey,
  },
  {
    title: 'Mechanical & Body Repair',
    description: 'Handle drivetrains, brakes, AC, collision damage, and windshields at a single Cypress facility.',
    icon: 'collision' as ServiceIconKey,
  },
  {
    title: 'Dedicated Account Management',
    description: 'Clear point of contact who understands your commercial vehicles, approval thresholds, and urgency.',
    icon: 'fleet' as ServiceIconKey,
  },
  {
    title: 'Service History Records',
    description: 'Organized repair and maintenance documentation by vehicle to simplify budgeting and resale.',
    icon: 'diagnostics' as ServiceIconKey,
  },
  {
    title: 'Coordinated Pickup & Delivery',
    description: 'Local shuttle support within 10 miles and coordinated vehicle drop-off to keep drivers productive.',
    icon: 'towing' as ServiceIconKey,
  },
  {
    title: 'Maintenance Planning',
    description: 'Proactive repair prioritization so work vehicles return to service predictably without surprise bills.',
    icon: 'booking' as ServiceIconKey,
  },
];

export const SEO_FAQS = [
  {
    question: 'Where is Galson Auto & Body located and which Cypress areas do you serve?',
    answer:
      'We are located at 12900 Cypress North Houston Rd, Cypress, TX 77429. Since 1993, we have served drivers and local fleets across Cypress, Bridgeland, Copperfield, Jersey Village, Tomball, Fairbanks, and Northwest Houston.',
  },
  {
    question: 'What are the hours for the Auto Shop and the Collision Body Shop?',
    answer:
      'Monday through Friday, both shops operate 8:00 AM to 6:00 PM (Body Shop takes lunch from 12:00 PM to 1:00 PM). On Saturdays, the Auto Shop is open 8:00 AM to 12:00 PM and the Body Shop is open 9:00 AM to 12:00 PM. Closed Sundays.',
  },
  {
    question: 'Can you handle both mechanical repairs and auto body collision work in one place?',
    answer:
      'Yes. Galson operates ASE-certified mechanical repair, engine diagnostics, four-wheel alignments, structural collision repair, and an eco-friendly water-borne PPG downdraft paint booth under one roof.',
  },
  {
    question: 'Do you coordinate with insurance companies, towing, and rental cars?',
    answer:
      'Yes. We work directly with insurance carriers on collision claims, provide 24/7 towing dispatch at 281-469-6432, offer complimentary local shuttle service within 10 miles, and coordinate Enterprise rental vehicles on site.',
  },
];

export type HotspotKey = 'overview' | 'engine' | 'brakes' | 'suspension' | 'wheels' | 'body';

export interface ShowcaseHotspot {
  id: HotspotKey;
  label: string;
  title: string;
  description: string;
  serviceSlug: string;
  serviceLabel: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  anchorWorld: [number, number, number];
  hoodOpen: boolean;
  bodyOpacity: number;
}

export const SHOWCASE_HOTSPOTS: ShowcaseHotspot[] = [
  {
    id: 'overview',
    label: 'Overview',
    title: 'Integrated Engineering',
    description: 'Mechanical repair, precision diagnostics, and factory-grade collision restoration handled under one roof.',
    serviceSlug: 'general-auto-repair',
    serviceLabel: 'Explore All Services',
    cameraPos: [3.65, 1.18, -4.05],
    targetPos: [0, 0.62, 0.2],
    anchorWorld: [0, 1.16, 0.1],
    hoodOpen: false,
    bodyOpacity: 1,
  },
  {
    id: 'engine',
    label: 'Engine',
    title: 'Engine & Diagnostics',
    description: 'Isolated mid-rear 4.5L DOHC V8 with moving camshaft gears, timing belts, serpentine drive, titanium headers, and diff.',
    serviceSlug: 'engine-diagnostics',
    serviceLabel: 'Engine Diagnostics',
    cameraPos: [2.05, 1.32, 2.28],
    targetPos: [0, 0.56, 1.08],
    anchorWorld: [0, 0.94, 1.1],
    hoodOpen: true,
    bodyOpacity: 0.08,
  },
  {
    id: 'brakes',
    label: 'Brakes',
    title: 'Braking System',
    description: 'Isolated 2-piece floating cross-drilled rotors, anodized hats, 6-piston monobloc calipers, and braided hydraulic lines.',
    serviceSlug: 'brake-system-repair',
    serviceLabel: 'Brake System Repair',
    cameraPos: [1.88, 0.52, -1.64],
    targetPos: [0.82, 0.36, -1.15],
    anchorWorld: [0.89, 0.42, -1.15],
    hoodOpen: false,
    bodyOpacity: 0.08,
  },
  {
    id: 'suspension',
    label: 'Suspension',
    title: 'Suspension & Steering',
    description: 'Isolated chassis: remote-reservoir coilovers, billet double wishbones, steering rack, curved sway bars, and CV half-shafts.',
    serviceSlug: 'suspension-steering',
    serviceLabel: 'Suspension & Steering',
    cameraPos: [2.65, 1.05, -2.55],
    targetPos: [0.05, 0.38, 0.05],
    anchorWorld: [0.76, 0.54, 1.49],
    hoodOpen: false,
    bodyOpacity: 0.08,
  },
  {
    id: 'wheels',
    label: 'Wheels',
    title: 'Wheels & Alignment',
    description: 'Sculpted 3D performance tires with deep water channels, shoulder lugs, sidewall specs, alignments, and TPMS calibration.',
    serviceSlug: 'tires-wheel-alignment',
    serviceLabel: 'Tires & Alignment',
    cameraPos: [2.65, 0.62, -1.96],
    targetPos: [0.83, 0.36, -1.15],
    anchorWorld: [0.95, 0.5, -1.15],
    hoodOpen: false,
    bodyOpacity: 0.14,
  },
  {
    id: 'body',
    label: 'Exterior Body',
    title: 'Collision & PPG Paint',
    description: 'Structural straightening, seamless panel alignment, and eco-friendly water-borne PPG downdraft refinishing.',
    serviceSlug: 'collision-repair',
    serviceLabel: 'Collision Repair',
    cameraPos: [-3.95, 1.38, 3.65],
    targetPos: [0, 0.6, 0.08],
    anchorWorld: [-0.88, 0.88, 0.22],
    hoodOpen: false,
    bodyOpacity: 1,
  },
];

export const PAINT_SWATCHES = [
  {name: 'Corsa Red', hex: '#C40814', seatName: 'Crimson Leather', seatHex: '#8E1017', metalness: 0.78, roughness: 0.14},
  {name: 'Jet Black', hex: '#101013', seatName: 'Obsidian Black', seatHex: '#1F1F24', metalness: 0.88, roughness: 0.13},
  {name: 'Stealth Gray', hex: '#4E525A', seatName: 'Slate Gray', seatHex: '#464A52', metalness: 0.84, roughness: 0.18},
  {name: 'Liquid Silver', hex: '#C6C8CE', seatName: 'Stone Gray', seatHex: '#6F737B', metalness: 0.96, roughness: 0.14},
  {name: 'Neon Green', hex: '#39E600', seatName: 'Acid Lime Leather', seatHex: '#1E7A0A', metalness: 0.58, roughness: 0.14},
  {name: 'Neon Cyan', hex: '#00D8FF', seatName: 'Electric Cyan Leather', seatHex: '#0A697A', metalness: 0.62, roughness: 0.13},
  {name: 'Neon Orange', hex: '#FF5500', seatName: 'Burnt Orange Leather', seatHex: '#9A3206', metalness: 0.6, roughness: 0.14},
] as const;

export function getServiceBySlug(slug: string): AutomotiveService | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
