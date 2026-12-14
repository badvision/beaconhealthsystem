/* eslint-disable */
/* global WebImporter */

import alertBannerParser from './parsers/alert-banner.js';
import breadcrumbsParser from './parsers/breadcrumbs.js';
import cardsTeaserParser from './parsers/cards-teaser.js';
import columnsMediaParser from './parsers/columns-media.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import locationCardsParser from './parsers/location-cards.js';
import ctaCalloutParser from './parsers/cta-callout.js';
import photoGalleryParser from './parsers/photo-gallery.js';
import articleListParser from './parsers/article-list.js';
import cardsProviderParser from './parsers/cards-provider.js';
import eventListParser from './parsers/event-list.js';
import eventDetailsParser from './parsers/event-details.js';
import tableParser from './parsers/table.js';
import columnsTilesParser from './parsers/columns-tiles.js';
import embedVideoParser from './parsers/embed-video.js';
import beaconButtonsTransformer from './transformers/beacon-buttons.js';
import beaconCleanupTransformer from './transformers/beacon-cleanup.js';
import beaconEventsTransformer from './transformers/beacon-events.js';
import beaconLinksTransformer from './transformers/beacon-links.js';
import beaconNewsTransformer from './transformers/beacon-news.js';
import beaconSectionsTransformer from './transformers/beacon-sections.js';
import beaconWiringTransformer from './transformers/beacon-wiring.js';
import { limitPath } from './links/rewrite.js';

const PAGE_TEMPLATE = {
  "name": "sidebar-content-page",
  "urls": [
    "https://www.beaconhealthsystem.org/20068-2/",
    "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/",
    "https://www.beaconhealthsystem.org/acute-care/",
    "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/",
    "https://www.beaconhealthsystem.org/advance-directives/",
    "https://www.beaconhealthsystem.org/alert/",
    "https://www.beaconhealthsystem.org/anxiety/",
    "https://www.beaconhealthsystem.org/arthritis/",
    "https://www.beaconhealthsystem.org/associate-resources/",
    "https://www.beaconhealthsystem.org/associate-resources/health/",
    "https://www.beaconhealthsystem.org/athletic-trainers/",
    "https://www.beaconhealthsystem.org/back-and-spine-care/",
    "https://www.beaconhealthsystem.org/balloon-sinuplasty/",
    "https://www.beaconhealthsystem.org/beacon-academy/",
    "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/",
    "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/",
    "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/",
    "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/",
    "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/",
    "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/",
    "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/",
    "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/",
    "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/",
    "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/",
    "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/",
    "https://www.beaconhealthsystem.org/beacon-pharmacy-services/",
    "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/",
    "https://www.beaconhealthsystem.org/behavioral-health-conditions/",
    "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/",
    "https://www.beaconhealthsystem.org/benefits-contact-information/",
    "https://www.beaconhealthsystem.org/blog/breastfeeding/",
    "https://www.beaconhealthsystem.org/blog/clase-en-espanol/",
    "https://www.beaconhealthsystem.org/blog/maternity-center-tours/",
    "https://www.beaconhealthsystem.org/blood-cancer-care/",
    "https://www.beaconhealthsystem.org/bone-and-joint-conditions/",
    "https://www.beaconhealthsystem.org/bone-density/",
    "https://www.beaconhealthsystem.org/bone-oncology-care/",
    "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/",
    "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/",
    "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/",
    "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/",
    "https://www.beaconhealthsystem.org/breast-care-education-and-resources/",
    "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/",
    "https://www.beaconhealthsystem.org/breast-care/",
    "https://www.beaconhealthsystem.org/breastfeeding-services/",
    "https://www.beaconhealthsystem.org/business-services/",
    "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/",
    "https://www.beaconhealthsystem.org/business-services/occupational-health/",
    "https://www.beaconhealthsystem.org/business-services/school-nursing/",
    "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/",
    "https://www.beaconhealthsystem.org/cancer-care-resources/",
    "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/",
    "https://www.beaconhealthsystem.org/cancer-education-and-resources/",
    "https://www.beaconhealthsystem.org/cancer-publications/",
    "https://www.beaconhealthsystem.org/cancer-research/",
    "https://www.beaconhealthsystem.org/cancer-services/",
    "https://www.beaconhealthsystem.org/cancer-treatment-specialties/",
    "https://www.beaconhealthsystem.org/cardiac-therapy/",
    "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/",
    "https://www.beaconhealthsystem.org/cardiovascular-testing/",
    "https://www.beaconhealthsystem.org/care-coordination/",
    "https://www.beaconhealthsystem.org/childbirth-classes/",
    "https://www.beaconhealthsystem.org/childbirth-e-class/",
    "https://www.beaconhealthsystem.org/common-orthopedic-conditions/",
    "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/",
    "https://www.beaconhealthsystem.org/community-support-request-form/",
    "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/",
    "https://www.beaconhealthsystem.org/concussion-clinic/",
    "https://www.beaconhealthsystem.org/concussions/",
    "https://www.beaconhealthsystem.org/contact-us/",
    "https://www.beaconhealthsystem.org/courier-services/",
    "https://www.beaconhealthsystem.org/ct-pet-scan/",
    "https://www.beaconhealthsystem.org/ct-scan/",
    "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/",
    "https://www.beaconhealthsystem.org/depression-services/",
    "https://www.beaconhealthsystem.org/dexa-scans-bone-density/",
    "https://www.beaconhealthsystem.org/diabetes-care/",
    "https://www.beaconhealthsystem.org/dining-options/",
    "https://www.beaconhealthsystem.org/disclaimers/",
    "https://www.beaconhealthsystem.org/discounts/",
    "https://www.beaconhealthsystem.org/elbow-care/",
    "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/",
    "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/",
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/",
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/",
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/",
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/",
    "https://www.beaconhealthsystem.org/emergency-education-and-resources/",
    "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/",
    "https://www.beaconhealthsystem.org/foot-and-ankle-care/",
    "https://www.beaconhealthsystem.org/foot-ankle-care/",
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/",
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/",
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/",
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/",
    "https://www.beaconhealthsystem.org/fractures/",
    "https://www.beaconhealthsystem.org/genetic-counseling/",
    "https://www.beaconhealthsystem.org/gift-shops/",
    "https://www.beaconhealthsystem.org/gynecologic-cancer-care/",
    "https://www.beaconhealthsystem.org/gynecologic-oncology/",
    "https://www.beaconhealthsystem.org/gynecology/",
    "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/",
    "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/",
    "https://www.beaconhealthsystem.org/hand-wrist-care/",
    "https://www.beaconhealthsystem.org/hello-world/",
    "https://www.beaconhealthsystem.org/hip-care/",
    "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/",
    "https://www.beaconhealthsystem.org/hip-care/snapping-hip/",
    "https://www.beaconhealthsystem.org/homecare-and-hospice-services/",
    "https://www.beaconhealthsystem.org/hospital-chargemaster/",
    "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/",
    "https://www.beaconhealthsystem.org/hospitalist-program/",
    "https://www.beaconhealthsystem.org/hospitals/",
    "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/",
    "https://www.beaconhealthsystem.org/hybrid-operating-suites/",
    "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/",
    "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/",
    "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/",
    "https://www.beaconhealthsystem.org/inpatient-rehabilitation/",
    "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/",
    "https://www.beaconhealthsystem.org/joint-replacement/",
    "https://www.beaconhealthsystem.org/ketamine-therapy/",
    "https://www.beaconhealthsystem.org/kidney-health/",
    "https://www.beaconhealthsystem.org/knee-care/",
    "https://www.beaconhealthsystem.org/language-interpreters/",
    "https://www.beaconhealthsystem.org/leadership/",
    "https://www.beaconhealthsystem.org/library/terms-of-use/",
    "https://www.beaconhealthsystem.org/life-insurance/",
    "https://www.beaconhealthsystem.org/lung-cancer-care/",
    "https://www.beaconhealthsystem.org/maternal-transport/",
    "https://www.beaconhealthsystem.org/maternity/",
    "https://www.beaconhealthsystem.org/mayo-clinic-care-network/",
    "https://www.beaconhealthsystem.org/measles-resources/",
    "https://www.beaconhealthsystem.org/medical-nutrition-therapy/",
    "https://www.beaconhealthsystem.org/medical-oncology/",
    "https://www.beaconhealthsystem.org/medical-records/",
    "https://www.beaconhealthsystem.org/memorial-childbirth-center/",
    "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/",
    "https://www.beaconhealthsystem.org/memorial-childbirth-classes/",
    "https://www.beaconhealthsystem.org/memorial-childbirth-unit/",
    "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/",
    "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/",
    "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/",
    "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/",
    "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/",
    "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/",
    "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/",
    "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/",
    "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/",
    "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/",
    "https://www.beaconhealthsystem.org/midwifery/",
    "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/",
    "https://www.beaconhealthsystem.org/mission-vision-and-values/",
    "https://www.beaconhealthsystem.org/mother-baby-unit/",
    "https://www.beaconhealthsystem.org/mri-services/",
    "https://www.beaconhealthsystem.org/musculoskeletal-testing/",
    "https://www.beaconhealthsystem.org/neck-and-head-care/",
    "https://www.beaconhealthsystem.org/neurological-rehabilitation/",
    "https://www.beaconhealthsystem.org/neurological-testing/",
    "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/",
    "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/",
    "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/",
    "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/",
    "https://www.beaconhealthsystem.org/notices/",
    "https://www.beaconhealthsystem.org/nuclear-medicine/",
    "https://www.beaconhealthsystem.org/occupational-nursing/",
    "https://www.beaconhealthsystem.org/occupational-therapy/",
    "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/",
    "https://www.beaconhealthsystem.org/orthopedic-care-team/",
    "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/",
    "https://www.beaconhealthsystem.org/orthopedic-oncology/",
    "https://www.beaconhealthsystem.org/orthopedic-specialties/",
    "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/",
    "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/",
    "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/",
    "https://www.beaconhealthsystem.org/paid-time-off/",
    "https://www.beaconhealthsystem.org/pain-treatment-options/",
    "https://www.beaconhealthsystem.org/palliative-care/",
    "https://www.beaconhealthsystem.org/paragon-clinics/",
    "https://www.beaconhealthsystem.org/parking/",
    "https://www.beaconhealthsystem.org/patient-care-concerns/",
    "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/",
    "https://www.beaconhealthsystem.org/patient-privacy/",
    "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/",
    "https://www.beaconhealthsystem.org/patient-safety-and-security/",
    "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/",
    "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/",
    "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/",
    "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/",
    "https://www.beaconhealthsystem.org/paws-program/",
    "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/",
    "https://www.beaconhealthsystem.org/pediatrics-education-and-support/",
    "https://www.beaconhealthsystem.org/physical-therapy/",
    "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/",
    "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/",
    "https://www.beaconhealthsystem.org/psychosis/",
    "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/",
    "https://www.beaconhealthsystem.org/radiation-oncology/",
    "https://www.beaconhealthsystem.org/radiology/",
    "https://www.beaconhealthsystem.org/recreational-therapy/",
    "https://www.beaconhealthsystem.org/rehabilitation-service-locations/",
    "https://www.beaconhealthsystem.org/reportable-events/",
    "https://www.beaconhealthsystem.org/schizophrenia/",
    "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/",
    "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/",
    "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/",
    "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/",
    "https://www.beaconhealthsystem.org/services/sports-surgeries/",
    "https://www.beaconhealthsystem.org/shoulder-care/",
    "https://www.beaconhealthsystem.org/sleep-centers/",
    "https://www.beaconhealthsystem.org/sleep-disorders-care-team/",
    "https://www.beaconhealthsystem.org/speech-therapy/",
    "https://www.beaconhealthsystem.org/spiritual-care/",
    "https://www.beaconhealthsystem.org/sports-medicine-clinic/",
    "https://www.beaconhealthsystem.org/sports-medicine/",
    "https://www.beaconhealthsystem.org/sprains-chronic-pain/",
    "https://www.beaconhealthsystem.org/spravato-nasal-spray/",
    "https://www.beaconhealthsystem.org/stop-bang-evaluation/",
    "https://www.beaconhealthsystem.org/strategic-initiatives/",
    "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/",
    "https://www.beaconhealthsystem.org/surgery-services-and-procedures/",
    "https://www.beaconhealthsystem.org/surgery/",
    "https://www.beaconhealthsystem.org/surgical-services/",
    "https://www.beaconhealthsystem.org/swing-bed-program/",
    "https://www.beaconhealthsystem.org/temporary-medical-staffing/",
    "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/",
    "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/",
    "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/",
    "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/",
    "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/",
    "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/",
    "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/",
    "https://www.beaconhealthsystem.org/trauma-team/",
    "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/",
    "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/",
    "https://www.beaconhealthsystem.org/types-of-sleep-disorders/",
    "https://www.beaconhealthsystem.org/ultrasound/",
    "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/",
    "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/",
    "https://www.beaconhealthsystem.org/website-privacy-statement/",
    "https://www.beaconhealthsystem.org/wellness/",
    "https://www.beaconhealthsystem.org/what-is-endometriosis/",
    "https://www.beaconhealthsystem.org/what-is-overactive-bladder/",
    "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/",
    "https://www.beaconhealthsystem.org/workplace-wiki/",
    "https://www.beaconhealthsystem.org/wound-care-2/",
    "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/",
    "https://www.beaconhealthsystem.org/wound-care-team/",
    "https://www.beaconhealthsystem.org/x-ray-services/",
    "https://www.beaconhealthsystem.org/your-beacon-benefits/",
    "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/",
    "https://www.beaconhealthsystem.org/your-path-to-healing/"
  ],
  "description": "Content page with a left 25% sidebar section navigation beside a 75% main text column, breadcrumbs above",
  "blocks": [
    {
      "name": "alert-banner",
      "instances": [
        "section.header-notice"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/20068-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
          "body > div.wrapper > div > section",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650772951"
        ],
        "https://www.beaconhealthsystem.org/acute-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/advance-directives/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/alert/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/anxiety/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/arthritis/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/associate-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/associate-resources/health/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/athletic-trainers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/back-and-spine-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-academy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/benefits-contact-information/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/blood-cancer-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-density/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/breast-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/breastfeeding-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/business-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-publications/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-research/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cardiac-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/care-coordination/": [
          "body > div.wrapper > div > section",
          "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1549547579008"
        ],
        "https://www.beaconhealthsystem.org/childbirth-classes/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/childbirth-e-class/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/community-support-request-form/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/concussion-clinic/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/concussions/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/contact-us/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/courier-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ct-pet-scan/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ct-scan/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/depression-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/diabetes-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/dining-options/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/disclaimers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/discounts/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elbow-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/foot-ankle-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/fractures/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/genetic-counseling/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/gift-shops/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/gynecology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hello-world/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hip-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hospitalist-program/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hospitals/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/joint-replacement/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ketamine-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/kidney-health/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/knee-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/language-interpreters/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/leadership/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/library/terms-of-use/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/life-insurance/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/lung-cancer-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/maternal-transport/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/maternity/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/measles-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/medical-oncology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/medical-records/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/midwifery/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mother-baby-unit/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/mri-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neck-and-head-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/neurological-testing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/notices/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/nuclear-medicine/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/occupational-nursing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/occupational-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/paid-time-off/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pain-treatment-options/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/palliative-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/paragon-clinics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/parking/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patient-care-concerns/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patient-privacy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
          "body > div.wrapper > div > section",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(1) > div > div.becon-section-yellow"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/paws-program/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/physical-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/psychosis/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/radiation-oncology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/radiology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/recreational-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/reportable-events/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/schizophrenia/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/shoulder-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/sleep-centers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/speech-therapy/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/spiritual-care/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/strategic-initiatives/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/surgery/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/surgical-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/swing-bed-program/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/trauma-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/ultrasound/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/website-privacy-statement/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/wellness/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/workplace-wiki/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/wound-care-2/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/wound-care-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/x-ray-services/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
          "body > div.wrapper > div > section"
        ],
        "https://www.beaconhealthsystem.org/your-path-to-healing/": [
          "body > div.wrapper > div > section"
        ]
      }
    },
    {
      "name": "breadcrumbs",
      "instances": [
        "#breadcrumbs",
        "div.beacon_breadcrumbs"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/20068-2/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/acute-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/advance-directives/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/alert/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/anxiety/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/arthritis/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/associate-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/associate-resources/health/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/athletic-trainers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/back-and-spine-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-academy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/benefits-contact-information/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/blood-cancer-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bone-density/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/breast-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/breastfeeding-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/business-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-publications/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-research/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cardiac-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/care-coordination/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/childbirth-classes/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/childbirth-e-class/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/community-support-request-form/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/concussion-clinic/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/concussions/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/contact-us/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/courier-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/ct-pet-scan/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/ct-scan/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/depression-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/diabetes-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/dining-options/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/disclaimers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/discounts/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elbow-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/foot-ankle-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/fractures/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/genetic-counseling/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/gift-shops/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/gynecology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hello-world/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hip-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hospitalist-program/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hospitals/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/joint-replacement/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/ketamine-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/kidney-health/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/knee-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/language-interpreters/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/leadership/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/library/terms-of-use/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/life-insurance/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/lung-cancer-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/maternal-transport/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/maternity/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/measles-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/medical-oncology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/medical-records/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/midwifery/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mother-baby-unit/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/mri-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neck-and-head-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/neurological-testing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/notices/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/nuclear-medicine/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/occupational-nursing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/occupational-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/paid-time-off/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pain-treatment-options/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/palliative-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/paragon-clinics/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/parking/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patient-care-concerns/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patient-privacy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/paws-program/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/physical-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/psychosis/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/radiation-oncology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/radiology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/recreational-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/reportable-events/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/schizophrenia/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/shoulder-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/sleep-centers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/speech-therapy/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/spiritual-care/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/strategic-initiatives/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/surgery/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/surgical-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/swing-bed-program/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/trauma-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/ultrasound/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/website-privacy-statement/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/wellness/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/workplace-wiki/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/wound-care-2/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/wound-care-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/x-ray-services/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
          "#breadcrumbs"
        ],
        "https://www.beaconhealthsystem.org/your-path-to-healing/": [
          "#breadcrumbs"
        ]
      }
    },
    {
      "name": "cards-teaser",
      "instances": [
        "div.be-related-link-container",
        "div.blog-three-up"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/20068-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/acute-care/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/advance-directives/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/alert/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/anxiety/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/arthritis/": [
          "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/associate-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/associate-resources/health/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/athletic-trainers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/back-and-spine-care/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-academy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/benefits-contact-information/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/blood-cancer-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-density/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/breast-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/breastfeeding-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/business-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-resources/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-publications/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-research/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-services/": [
          "#wpb-content-root > div > div > div > div > div > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cardiac-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/care-coordination/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/childbirth-classes/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/childbirth-e-class/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element.vc_custom_1593808322965",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/community-support-request-form/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/concussion-clinic/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/concussions/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/contact-us/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/courier-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ct-pet-scan/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ct-scan/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/depression-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/diabetes-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/dining-options/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/disclaimers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/discounts/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elbow-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/foot-ankle-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/fractures/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/genetic-counseling/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/gift-shops/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/gynecology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hello-world/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hip-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hospitalist-program/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hospitals/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div:nth-child(2)",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div:nth-child(5)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/joint-replacement/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ketamine-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/kidney-health/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/knee-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/language-interpreters/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/leadership/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/library/terms-of-use/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/life-insurance/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/lung-cancer-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/maternal-transport/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/maternity/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/measles-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/medical-oncology/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/medical-records/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/midwifery/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mother-baby-unit/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/mri-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neck-and-head-care/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/neurological-testing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/notices/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/nuclear-medicine/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/occupational-nursing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/occupational-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/paid-time-off/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pain-treatment-options/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/palliative-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/paragon-clinics/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/parking/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patient-care-concerns/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patient-privacy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/paws-program/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/physical-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/psychosis/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/radiation-oncology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/radiology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/recreational-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
          "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/reportable-events/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/schizophrenia/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(4) > div > div > div",
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(5) > div > div > div",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/shoulder-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/sleep-centers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/speech-therapy/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/spiritual-care/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
          "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/strategic-initiatives/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/surgery/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/surgical-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/swing-bed-program/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/trauma-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/ultrasound/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/website-privacy-statement/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/wellness/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/workplace-wiki/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/wound-care-2/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/wound-care-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/x-ray-services/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ],
        "https://www.beaconhealthsystem.org/your-path-to-healing/": [
          "#wpb-content-root > div:nth-child(2)",
          "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-related-link-container"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650332568",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650457111",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650522198",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650561566",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650586367",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650603180",
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1553650635908"
        ],
        "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
        ],
        "https://www.beaconhealthsystem.org/ketamine-therapy/": [
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
        ],
        "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.section-beacon-berry"
        ],
        "https://www.beaconhealthsystem.org/medical-records/": [
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611"
        ],
        "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
        ],
        "https://www.beaconhealthsystem.org/strategic-initiatives/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1633638154985"
        ],
        "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
          "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "#yext-faq > div > div.yext-question-container",
        "div.q_accordion_holder"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/acute-care/": [
          "#yext-faq > div > div.yext-question-container.FAQ-83",
          "#yext-faq > div > div.yext-question-container.FAQ-219",
          "#yext-faq > div > div.yext-question-container.FAQ-216",
          "#yext-faq > div > div.yext-question-container.FAQ-240",
          "#yext-faq > div > div.yext-question-container.FAQ-197",
          "#yext-faq > div > div.yext-question-container.FAQ-225",
          "#yext-faq > div > div.yext-question-container.FAQ-217",
          "#yext-faq > div > div.yext-question-container.FAQ-454",
          "#yext-faq > div > div.yext-question-container.FAQ-218",
          "#yext-faq > div > div.yext-question-container.FAQ-461",
          "#yext-faq > div > div.yext-question-container.FAQ-198",
          "#yext-faq > div > div.yext-question-container.FAQ-196",
          "#yext-faq > div > div.yext-question-container.FAQ-226",
          "#yext-faq > div > div.yext-question-container.FAQ-220",
          "#yext-faq > div > div.yext-question-container.FAQ-215",
          "#yext-faq > div > div.yext-question-container.FAQ-241",
          "#yext-faq > div > div.yext-question-container.FAQ-237",
          "#yext-faq > div > div.yext-question-container.FAQ-238",
          "#yext-faq > div > div.yext-question-container.FAQ-199"
        ],
        "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
          "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
        ],
        "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
          "#wpb-content-root > div > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
          "#yext-faq > div > div.yext-question-container.\\33 775862781461768457",
          "#yext-faq > div > div.yext-question-container.\\37 198780753584225527",
          "#yext-faq > div > div.yext-question-container.\\35 553748182197760142",
          "#yext-faq > div > div.yext-question-container.\\36 243028231552310111",
          "#yext-faq > div > div.yext-question-container.\\33 084209367802209726",
          "#yext-faq > div > div.yext-question-container.\\38 041103781885501716"
        ],
        "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
          "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
          "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
          "#yext-faq > div > div.yext-question-container.\\31 980399602803601164"
        ],
        "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
          "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
          "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
          "#yext-faq > div > div.yext-question-container.\\31 980399602803601164",
          "#yext-faq > div > div.yext-question-container.\\39 008688108433759628"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.q_accordion_holder.clearfix.wpb_content_element.accordion.without_icon.not-column-inherit.ui-accordion.ui-widget.ui-helper-reset"
        ],
        "https://www.beaconhealthsystem.org/joint-replacement/": [
          "#yext-faq > div > div.yext-question-container.FAQ-338",
          "#yext-faq > div > div.yext-question-container.FAQ-340",
          "#yext-faq > div > div.yext-question-container.FAQ-503",
          "#yext-faq > div > div.yext-question-container.FAQ-91",
          "#yext-faq > div > div.yext-question-container.faq_500",
          "#yext-faq > div > div.yext-question-container.FAQ-337",
          "#yext-faq > div > div.yext-question-container.FAQ-501",
          "#yext-faq > div > div.yext-question-container.FAQ-93",
          "#yext-faq > div > div.yext-question-container.FAQ-88",
          "#yext-faq > div > div.yext-question-container.FAQ-500",
          "#yext-faq > div > div.yext-question-container.FAQ-89",
          "#yext-faq > div > div.yext-question-container.FAQ-90",
          "#yext-faq > div > div.yext-question-container.FAQ-87",
          "#yext-faq > div > div.yext-question-container.\\35 534464245466724471",
          "#yext-faq > div > div.yext-question-container.FAQ-336",
          "#yext-faq > div > div.yext-question-container.\\32 04611509869730650",
          "#yext-faq > div > div.yext-question-container.\\33 403072491248862845",
          "#yext-faq > div > div.yext-question-container.FAQ-332",
          "#yext-faq > div > div.yext-question-container.FAQ-333",
          "#yext-faq > div > div.yext-question-container.FAQ-335",
          "#yext-faq > div > div.yext-question-container.FAQ-94",
          "#yext-faq > div > div.yext-question-container.FAQ-499",
          "#yext-faq > div > div.yext-question-container.FAQ-341",
          "#yext-faq > div > div.yext-question-container.FAQ-339",
          "#yext-faq > div > div.yext-question-container.FAQ-334"
        ],
        "https://www.beaconhealthsystem.org/lung-cancer-care/": [
          "#wpb-content-root > div:nth-child(2)"
        ],
        "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
          "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
          "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
          "#yext-faq > div > div.yext-question-container.\\31 980399602803601164"
        ],
        "https://www.beaconhealthsystem.org/neurological-testing/": [
          "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
          "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
          "#yext-faq > div > div.yext-question-container.\\31 980399602803601164"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
          "#yext-faq > div > div.yext-question-container.FAQ-338",
          "#yext-faq > div > div.yext-question-container.FAQ-340",
          "#yext-faq > div > div.yext-question-container.FAQ-503",
          "#yext-faq > div > div.yext-question-container.FAQ-91",
          "#yext-faq > div > div.yext-question-container.faq_500",
          "#yext-faq > div > div.yext-question-container.FAQ-337",
          "#yext-faq > div > div.yext-question-container.FAQ-501",
          "#yext-faq > div > div.yext-question-container.FAQ-93",
          "#yext-faq > div > div.yext-question-container.FAQ-88",
          "#yext-faq > div > div.yext-question-container.FAQ-500",
          "#yext-faq > div > div.yext-question-container.FAQ-89",
          "#yext-faq > div > div.yext-question-container.FAQ-90",
          "#yext-faq > div > div.yext-question-container.FAQ-87",
          "#yext-faq > div > div.yext-question-container.\\35 534464245466724471",
          "#yext-faq > div > div.yext-question-container.FAQ-336",
          "#yext-faq > div > div.yext-question-container.\\32 04611509869730650",
          "#yext-faq > div > div.yext-question-container.\\33 403072491248862845",
          "#yext-faq > div > div.yext-question-container.FAQ-332",
          "#yext-faq > div > div.yext-question-container.FAQ-333",
          "#yext-faq > div > div.yext-question-container.FAQ-335",
          "#yext-faq > div > div.yext-question-container.FAQ-94",
          "#yext-faq > div > div.yext-question-container.FAQ-499",
          "#yext-faq > div > div.yext-question-container.FAQ-341",
          "#yext-faq > div > div.yext-question-container.FAQ-339",
          "#yext-faq > div > div.yext-question-container.FAQ-334"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(1)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(2)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(3)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(4)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(5)",
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div:nth-child(6)",
          "#yext-faq > div > div.yext-question-container.\\32 599079239870994242",
          "#yext-faq > div > div.yext-question-container.\\32 361163577994561663",
          "#yext-faq > div > div.yext-question-container.\\39 031293840000843383",
          "#yext-faq > div > div.yext-question-container.\\33 857295828838270834",
          "#yext-faq > div > div.yext-question-container.\\31 385459027941307226",
          "#yext-faq > div > div.yext-question-container.\\39 59689841774804391",
          "#yext-faq > div > div.yext-question-container.\\32 532313855003894622",
          "#yext-faq > div > div.yext-question-container.\\36 692816011720394689",
          "#yext-faq > div > div.yext-question-container.\\36 636293491691329810",
          "#yext-faq > div > div.yext-question-container.\\34 778206163296933863",
          "#yext-faq > div > div.yext-question-container.\\34 667461955142355396",
          "#yext-faq > div > div.yext-question-container.\\33 641476491038213886",
          "#yext-faq > div > div.yext-question-container.\\35 268666797433991524",
          "#yext-faq > div > div.yext-question-container.\\38 649955944516401406",
          "#yext-faq > div > div.yext-question-container.\\39 061959809860217133",
          "#yext-faq > div > div.yext-question-container.\\36 363826828437140841",
          "#yext-faq > div > div.yext-question-container.\\33 29076480203863034",
          "#yext-faq > div > div.yext-question-container.\\31 081555748577557190",
          "#yext-faq > div > div.yext-question-container.\\33 291938046794703367",
          "#yext-faq > div > div.yext-question-container.\\37 558620325834462531",
          "#yext-faq > div > div.yext-question-container.\\35 353979911413663469"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine/": [
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/ultrasound/": [
          "#yext-faq > div > div.yext-question-container.\\32 959074169505414613",
          "#yext-faq > div > div.yext-question-container.\\32 769028419108814981",
          "#yext-faq > div > div.yext-question-container.\\33 350734045569161289",
          "#yext-faq > div > div.yext-question-container.\\32 733334693735062876"
        ]
      }
    },
    {
      "name": "location-cards",
      "instances": [
        "#yext-location-cards > div.scroller"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/arthritis/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/blood-cancer-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/bone-density/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/breast-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/cancer-care-resources/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/cancer-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/contact-us/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/genetic-counseling/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/gift-shops/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/gynecology/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/hospitals/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/kidney-health/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/library/terms-of-use/": [
          "#yext-results > div:nth-child(1)",
          "#yext-results > div:nth-child(2)",
          "#yext-results > div:nth-child(3)",
          "#yext-location-cards > div > div:nth-child(1)",
          "#yext-location-cards > div > div:nth-child(2)",
          "#yext-location-cards > div > div:nth-child(3)"
        ],
        "https://www.beaconhealthsystem.org/maternity/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/midwifery/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/mri-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/nuclear-medicine/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/pain-treatment-options/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/radiology/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/sleep-centers/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/surgery/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/ultrasound/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/wound-care-2/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/x-ray-services/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ],
        "https://www.beaconhealthsystem.org/your-path-to-healing/": [
          "#yext-location-cards > div.scroller.slick-initialized.slick-slider"
        ]
      }
    },
    {
      "name": "cta-callout",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593567227944"
        ],
        "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593798833775"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593570916841"
        ],
        "https://www.beaconhealthsystem.org/joint-replacement/": [
          "#wpb-content-root > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/medical-oncology/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593567920313"
        ],
        "https://www.beaconhealthsystem.org/radiation-oncology/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593570916841"
        ]
      }
    },
    {
      "name": "photo-gallery",
      "instances": [
        "div.qode-advanced-image-gallery"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
          "#wpb-content-root > div > div > div > div > div > div.qode-advanced-image-gallery.qode-aig-masonry-type.qode-normal-space"
        ]
      }
    },
    {
      "name": "article-list",
      "instances": [
        "div.inspiring-stories-container > div",
        "div.latest_post_holder",
        "div.qode-blog-carousel-titled > div.qode-bct-posts-holder"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
        ],
        "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div"
        ]
      }
    },
    {
      "name": "cards-provider",
      "instances": [
        "#yext-provider-cards > div.providers-slider"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/bone-oncology-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/elbow-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/fractures/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/genetic-counseling/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/hand-wrist-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/hip-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/knee-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/library/terms-of-use/": [
          "#yext-provider-cards > div:nth-child(2)",
          "#yext-provider-cards > div:nth-child(3)",
          "#yext-provider-cards > div:nth-child(4)"
        ],
        "https://www.beaconhealthsystem.org/maternity/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/medical-oncology/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/psychosis/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/radiation-oncology/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/schizophrenia/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > div"
        ],
        "https://www.beaconhealthsystem.org/shoulder-care/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ],
        "https://www.beaconhealthsystem.org/sports-medicine/": [
          "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted"
        ]
      }
    },
    {
      "name": "event-list",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-header__messages.tribe-events-c-messages.tribe-common-b2.tribe-common-c-loader__dot.tribe-common-c-loader__dot--third",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-header__events-bar.tribe-events-c-events-bar.tribe-events-c-events-bar--border",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > header > div.tribe-events-c-top-bar.tribe-events-header__top-bar",
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > div.tribe-events-c-subscribe-dropdown__container"
        ]
      }
    },
    {
      "name": "event-details",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
          "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > section > nav"
        ]
      }
    },
    {
      "name": "table",
      "instances": [
        "div.two_columns_25_75 > div.column2 table"
      ],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
          "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > table"
        ],
        "https://www.beaconhealthsystem.org/notices/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > table:nth-child(13)",
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > table:nth-child(17)"
        ],
        "https://www.beaconhealthsystem.org/trauma-team/": [
          "#wpb-content-root > div > div > div > div > div > div > div > table"
        ]
      }
    },
    {
      "name": "columns-tiles",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
          "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [],
      "pageInstances": {
        "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
          "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1596050651678"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "notice",
      "name": "notice",
      "selector": [
        "section.header-notice"
      ],
      "style": null,
      "blocks": [
        "alert-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "breadcrumbs",
      "name": "breadcrumbs",
      "selector": [
        "#breadcrumbs",
        "div.beacon_breadcrumbs"
      ],
      "style": null,
      "blocks": [
        "breadcrumbs"
      ],
      "defaultContent": []
    },
    {
      "id": "sidebar",
      "name": "section navigation sidebar (25% left column)",
      "selector": [
        "div.two_columns_25_75 > div.column1"
      ],
      "style": "sidebar",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "main-intro",
      "name": "main column (classic editor content, or content before the first WPBakery row)",
      "selector": [
        "div.two_columns_25_75 > div.column2 > div.column_inner > :first-child:not(#wpb-content-root)",
        "#wpb-content-root > :first-child:not(div.vc_row)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": [
        "body > div.wrapper > div > div > div > div.container > div > div > div.column1",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "body > div.wrapper > div > div > div > div.be-ix-link-block > div > div.be-block-header",
        "#wpb-content-root > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#yext-location-cards > div.location-title",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-image",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > h5",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > a",
        "#yext-location-cards > div.scroller.slick-initialized.slick-slider > div > div > div > div.card-body > ul",
        "#wpb-content-root > div:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div > div > h1",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(4)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > h3",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > p",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > h3:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > ul:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > h3:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > ul:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > h3:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > p",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3) > div > div > div > div > div > div > ul:nth-child(9)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593800906920 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(5)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h1",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(4)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(5)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(7)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(8)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(9)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(10)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(11)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(12)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(13)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(14)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(15)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(16)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(17)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(18)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(19)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(20)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(21)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(22)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(23)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(24)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(25)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(27)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(28)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(29)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(30)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(31)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(32)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(33)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(34)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(35)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(36)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2:nth-child(37)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(38)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(39)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ol:nth-child(40)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(41)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ol:nth-child(42)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(43)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(4)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(6)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(7)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(8)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(9)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(10)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(11)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(12)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(13)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(14)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(15)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(16)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(17)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(18)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(19)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(20)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(21)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(22)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(23)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(24)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(25)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(26)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(27)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(28)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(29)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(30)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(31)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(32)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(33)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(34)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(35)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(36)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(37)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(38)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(39)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > h3:nth-child(40)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(41)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(42)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > p:nth-child(43)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div > div > ul:nth-child(44)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1740664243412",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(4)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h1",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(2)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(3)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(4)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(5)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(6)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(7)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(8)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(9)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(10)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(11)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(12)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(13)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(14)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(15)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > h2",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > h3",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > ul",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > p",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(8)",
        "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(10)",
        "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(12)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(13)",
        "#wpb-content-root > div > div > div > div > div > div > div > h3:nth-child(14)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(15)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(16)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(17)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(18)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(19)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(20)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(21)",
        "#post-19628 > div > div.post_image",
        "#post-19628 > div > div.post_text > div > h1",
        "#post-19628 > div > div.post_text > div > div",
        "#post-19628 > div > div.post_text > div > p",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > h3",
        "#post-19623 > div > div.post_image",
        "#post-19623 > div > div.post_text > div > h1",
        "#post-19623 > div > div.post_text > div > div",
        "#post-19623 > div > div.post_text > div > p",
        "#post-1 > div > div.post_image",
        "#post-1 > div > div.post_text > div > h1",
        "#post-1 > div > div.post_text > div > div",
        "#post-1 > div > div.post_text > div > p",
        "#yext-provider-cards > div.providers-title",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(11)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(12)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(14)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(16)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(17)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(19)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(20)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(22)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(23)",
        "#wpb-content-root > div > div > div > div > div > div > div > p:nth-child(24)",
        "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1779890059086",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > h3",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(8)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(10)",
        "#wpb-content-root > div > div > div > div > div > div > div > h2:nth-child(11)",
        "#wpb-content-root > div > div > div > div > div > div > div > ul:nth-child(12)",
        "#wpb-content-root > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(5)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(6)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(7)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(8)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(9)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(10)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(11)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(12)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(13)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(14)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(15)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(17)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(18)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(19)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(20)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(21)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(22)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(23)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(24)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3:nth-child(25)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(26)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(27)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(28)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(29)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(30)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(31)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(32)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(33)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(34)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(35)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(36)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(37)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(38)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(39)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(41)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593799885595",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596036314524",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h1",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(2)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(5)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > ul:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(7)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(8)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(10)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(11)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(12)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > ul:nth-child(13)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(14)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(15)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(16)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(17)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(18)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(19)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(20)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(21)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(22)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(23)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(24)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(25)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(26)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(27)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(28)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h2:nth-child(30)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(31)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(32)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(33)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(34)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > ul:nth-child(35)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(36)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(37)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(38)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(39)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > h3:nth-child(40)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(41)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(4) > div > h2",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(4) > div > div.elementor-element.elementor-element-78f2f58.elementor-widget.elementor-widget-theme-post-title.elementor-page-title.elementor-widget-heading",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(4) > div > div.elementor-element.elementor-element-a8abf36.elementor-widget.elementor-widget-theme-post-content",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(3)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(4)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(5)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(6)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(7)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(8)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(9)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul:nth-child(11)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(12)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(13)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611 > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611 > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1629732639611 > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(3)",
        "#yext-provider-cards > div.providers-slider.slick-initialized.slick-slider.slick-dotted > ul",
        "#wpb-content-root > div:nth-child(1) > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593571478090",
        "#wpb-content-root > div:nth-child(5)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(2)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h3:nth-child(3)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h3:nth-child(5)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(8)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > ul",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2:nth-child(16)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(17)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(18)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(19)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > ul:nth-child(7)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(8)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h3",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(10)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(12)",
        "#covid-test-pricing",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > h4:nth-child(15)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(16)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div > div > p:nth-child(21)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h2:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h3",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > p",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h2:nth-child(6)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(8)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(10)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(12)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(14)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(16)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(18)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(20)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(22)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(24)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(26)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(28)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(30)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(32)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.beacon_content_title",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > section:nth-child(2)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > section.mayo-section.general-terms-and-conditions",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > div.beacon_content.beacon_content_last_update",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon-copyright",
        "#ad-unit-loc",
        "#yext-provider-cards > h4",
        "#yext-service-cards > h4",
        "#yext-location-cards > h4",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > h2",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div > div > h2",
        "#wpb-content-root > div > div > div > div > div > div.wpb_text_column.wpb_content_element.vc_custom_1641920874889",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1541008141879",
        "#wpb-content-root > div:nth-child(3) > div > div.wpb_column.vc_column_container.vc_col-sm-12.vc_col-has-fill",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(1)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(5)",
        "#post-26 > div.post_content_holder > div.post_image",
        "#post-26 > div.post_content_holder > div.post_text > div > h1",
        "#post-26 > div.post_content_holder > div.post_text > div > div.post_info",
        "#wpb-content-root",
        "#post-26 > div.single_tags.clearfix",
        "#post-30924 > div.post_content_holder > div.post_image",
        "#post-30924 > div.post_content_holder > div.post_text > div > h1",
        "#post-30924 > div.post_content_holder > div.post_text > div > div",
        "#post-30924 > div.post_content_holder > div.post_text > div > h3",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(4)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(5)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(6)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(7)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(8)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(9)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(10)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(11)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(12)",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(13)",
        "#post-30924 > div.post_content_holder > div.post_text > div > h4",
        "#post-30924 > div.post_content_holder > div.post_text > div > p:nth-child(15)",
        "#post-30924 > div.single_tags.clearfix",
        "#post-30900 > div.post_content_holder > div.post_image",
        "#post-30900 > div.post_content_holder > div.post_text > div > h1",
        "#post-30900 > div.post_content_holder > div.post_text > div > div",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(3)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(4)",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(5)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(6)",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(7)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(8)",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(9)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(10)",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(11)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(12)",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(13)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(14)",
        "#post-30900 > div.post_content_holder > div.post_text > div > h2:nth-child(15)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(16)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(17)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(18)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(19)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(20)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(21)",
        "#post-30900 > div.post_content_holder > div.post_text > div > p:nth-child(22)",
        "#post-30900 > div.single_tags.clearfix",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(11)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(12)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(16)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(20)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(21)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(22)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(23)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(24)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(25)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(27)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(28)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(29)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(30)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(31)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(32)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(33)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(34)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(35)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(36)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(37)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(38)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(39)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(40)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(42)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(43)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(44)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(45)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(46)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(47)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > p:nth-child(48)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1634591985839 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593799885595 > div > div > div > div > div > div > p:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593799885595 > div > div > div > div > div > div > p:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(15)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(17)",
        "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div:nth-child(1) > div > div:nth-child(1)",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h2",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > h3",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > div > div > div > div",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593571478090 > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1593571478090 > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > h3",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > div > div > div > div.wpb_single_image.wpb_content_element.vc_align_left",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(2) > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(4) > div > div > h3",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(4) > div > div > p",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(5) > div > div > h3",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div:nth-child(5) > div > div > p",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_widgetised_column.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1596030228997 > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div:nth-child(3) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div > div > div > div > div > div > div > h2",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-acbc784.elementor-widget.elementor-widget-text-editor",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-1e6ea8d.elementor-widget.elementor-widget-text-editor",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-2549311.elementor-widget.elementor-widget-oew-buttons",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-b664667.elementor-widget.elementor-widget-heading",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-2bfede4.elementor-widget.elementor-widget-text-editor",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-8b019e2.elementor-widget.elementor-widget-heading",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-0dd257b.elementor-widget.elementor-widget-text-editor",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-a7ce208.elementor-widget.elementor-widget-heading",
        "#wpb-content-root > div > div > div > div > div > div > div > div.elementor-element.elementor-element-85abf5c.elementor-widget.elementor-widget-text-editor",
        "#wpb-content-root > h2:nth-child(4)",
        "#wpb-content-root > h2:nth-child(5)",
        "#wpb-content-root > h1:nth-child(7)",
        "#wpb-content-root > h3:nth-child(8)",
        "#wpb-content-root > h3:nth-child(9)",
        "#wpb-content-root > h3:nth-child(10)",
        "#wpb-content-root > h3:nth-child(11)",
        "#wpb-content-root > h3:nth-child(12)",
        "#wpb-content-root > h3:nth-child(13)",
        "#wpb-content-root > h2:nth-child(14)",
        "#wpb-content-root > h3:nth-child(15)",
        "#wpb-content-root > h2:nth-child(17)",
        "#wpb-content-root > h3:nth-child(18)",
        "#wpb-content-root > h2:nth-child(19)",
        "#wpb-content-root > p:nth-child(20)",
        "#wpb-content-root > ol",
        "#wpb-content-root > p:nth-child(22)",
        "#wpb-content-root > h3:nth-child(23)",
        "#wpb-content-root > h3:nth-child(24)",
        "#wpb-content-root > h3:nth-child(25)",
        "#wpb-content-root > h3:nth-child(26)",
        "#wpb-content-root > h3:nth-child(27)",
        "#wpb-content-root > h3:nth-child(28)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > h3",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > ul",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div > div > div > div > div > div.wpb_text_column.wpb_content_element",
        "#wpb-content-root > div > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner.vc_custom_1562618498113",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1593800906920 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div > div > div > div > div > a",
        "#wpb-content-root > div:nth-child(2) > div > div > div > div > div.vc_row.wpb_row.section.vc_row-fluid.vc_inner",
        "#wpb-content-root > div > div > div > div > div > div.call_to_action.simple",
        "#wpb-content-root > div > div > div > div > div > div:nth-child(1) > div > p:nth-child(6)",
        "#wpb-content-root > div > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "body > div.wrapper > div > div > div > div.container > div > div > div.column2 > div > article > div.beacon_content.Article > div.lang-toggle",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(4)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(5)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(6)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(7)",
        "#wpb-content-root > div:nth-child(1) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element > div > div > div > div > div:nth-child(8)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(1)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(2)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(4)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(5)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(6)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(7)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.vc_custom_1596050643169 > div > div > div > div > div > div > div > div > div > div:nth-child(8)",
        "#wpb-content-root > div:nth-child(4) > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "#wpb-content-root > div:nth-child(5) > div > div > div > div > a",
        "#wpb-content-root > div > div > div > div > div > a:nth-child(4)",
        "#wpb-content-root > div > div > div > div > div > a:nth-child(9)",
        "#wpb-content-root > div > div > div > div > div > a:nth-child(13)",
        "#wpb-content-root > div > div > div > div > div > a:nth-child(18)",
        "#wpb-content-root > div > div > div > div > div > a:nth-child(19)",
        "#wpb-content-root > div.vc_row.wpb_row.section.vc_row-fluid.service-detail-row.vc_custom_1596030228997 > div > div > div > div > div.wpb_raw_code.wpb_raw_html.wpb_content_element",
        "body > div.wrapper > div > div > div > div.container",
        "#wpb-content-root > div > div > div > div > div > div > div > div:nth-child(3)",
        "#wpb-content-root > div > div > div > div > div > div > div > div:nth-child(11)"
      ]
    },
    {
      "id": "row-1",
      "name": "main column row 1",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(1)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-2",
      "name": "main column row 2",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(2)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-3",
      "name": "main column row 3",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(3)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-4",
      "name": "main column row 4",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(4)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-5",
      "name": "main column row 5",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(5)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-6",
      "name": "main column row 6",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(6)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-7",
      "name": "main column row 7",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(7)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-8",
      "name": "main column row 8",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(8)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-9",
      "name": "main column row 9",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(9)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-10",
      "name": "main column row 10",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(10)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-11",
      "name": "main column row 11",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(11)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "row-12",
      "name": "main column row 12",
      "selector": [
        "#wpb-content-root > div.vc_row:nth-of-type(12)"
      ],
      "style": null,
      "blocks": [
        "cards-teaser",
        "columns-media",
        "accordion-faq",
        "location-cards",
        "article-list",
        "cta-callout",
        "photo-gallery",
        "cards-provider",
        "event-list",
        "event-details",
        "table",
        "columns-tiles",
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "recent-news",
      "name": "recent news and stories",
      "selector": [
        "div.inspiring-stories-container"
      ],
      "style": "light-gray",
      "blocks": [
        "article-list"
      ],
      "defaultContent": []
    },
    {
      "id": "related-links",
      "name": "related information",
      "selector": [
        "div.be-ix-link-block"
      ],
      "style": "pale-blue",
      "blocks": [
        "cards-teaser"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.beaconhealthsystem.org/20068-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/achievements-accomplishments-and-accolades-in-2018/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/acute-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/adult-inpatient-mental-health-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/advance-directives/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/alert/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/anxiety/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/arthritis/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/associate-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/associate-resources/health/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/athletic-trainers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/back-and-spine-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/balloon-sinuplasty/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-academy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-allegan-volunteers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-cancer-care-support-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-connected-care/for-employers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-connected-care/scheduled-visits/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-connected-care/troubleshooting/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-dowagiac-volunteer-information/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-home-care-pharmacy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-kalamazoo-birthing-center/virtual-tour/": [
      "div.geo-modal",
      "div.vc_column-inner > div:nth-child(1) > div:nth-child(4)",
      "div.vc_column-inner > div:nth-child(1) > div:nth-child(5)"
    ],
    "https://www.beaconhealthsystem.org/beacon-kalamazoo-volunteers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-medical-group-missed-appointment-policy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-pharmacy-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/beacon-specialty-pharmacy-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/behavioral-health-conditions/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/behavioral-health-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/benefits-contact-information/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/blog/breastfeeding/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/blog/clase-en-espanol/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/blog/maternity-center-tours/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/blood-cancer-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-and-joint-conditions/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-density/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-oncology-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-oncology-care/bone-cyst/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-oncology-care/chondroma/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/bone-oncology-care/osteochondroma/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/brain-injury-intensive-outpatient-program/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/breast-care-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/breast-care-services-and-procedures/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/breast-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/breastfeeding-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/business-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/business-services/correctional-health-care-staffing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/business-services/occupational-health/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/business-services/school-nursing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-care-at-beacon-what-to-expect/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-care-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-care/three-ways-to-support-a-cancer-patient/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-publications/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-research/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cancer-treatment-specialties/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cardiac-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cardiopulmonary-rehabilitation/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/cardiovascular-testing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/care-coordination/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/childbirth-classes/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/childbirth-e-class/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/common-orthopedic-conditions/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/community-hospital-of-bremen-volunteers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/community-support-request-form/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/computed-tomography-ct-scans/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/concussion-clinic/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/concussions/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/contact-us/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/courier-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ct-pet-scan/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ct-scan/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/da-vinci-robotic-surgery/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/depression-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/dexa-scans-bone-density/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/diabetes-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/dining-options/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/disclaimers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/discounts/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elbow-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elkhart-general-center-for-women-and-children/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elkhart-general-childbirth-classes/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-faq/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-orientation-dates/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-requirements/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/elkhart-general-volunteer-service-areas/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/emergency-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/flu-clinic-dates-and-locations/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/foot-and-ankle-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/foot-ankle-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/disability/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/education/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/for-current-associates/voluntary-benefits/retirement/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/fractures/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/genetic-counseling/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/gift-shops/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/gynecologic-cancer-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/gynecologic-oncology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/gynecology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hand-wrist-and-elbow-care/mallet-finger/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hand-wrist-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hello-world/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hip-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hip-care/hip-fracture-education/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hip-care/snapping-hip/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/homecare-and-hospice-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hospital-chargemaster/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hospital-price-transparency-and-price-estimator-tool/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hospitalist-program/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hospitals/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/how-balloon-sinuplasty-technology-works/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/hybrid-operating-suites/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/indiana-inpatient-palliative-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/information-about-nondiscrimination-and-accessibility-to-quality-health-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/inpatient-mental-health-care-for-adolescents/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/inpatient-rehabilitation/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/interventional-psychiatric-treatments/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/joint-replacement/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ketamine-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/kidney-health/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/knee-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/language-interpreters/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/leadership/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/library/terms-of-use/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/life-insurance/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/lung-cancer-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/maternal-transport/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/maternity/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mayo-clinic-care-network/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/measles-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/medical-nutrition-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/medical-oncology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/medical-records/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-childbirth-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-childbirth-center/tour/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-childbirth-classes/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-childbirth-unit/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-emergency-care-center-and-memorial-leighton-trauma-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-hospital-volunteers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-special-care-obstetrics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-volunteer-orientation-dates/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-volunteer-requirements/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-volunteer-service-areas/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/memorial-volunteers-faqs/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mental-and-behavioral-health-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/michigan-inpatient-palliative-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/michigan-outpatient-palliative-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/midwifery/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mini-medical-university-for-teens/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mission-vision-and-values/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mother-baby-unit/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/mri-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/musculoskeletal-testing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neck-and-head-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neurological-rehabilitation/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/neurological-testing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/news/2017/10/25/healthiest-workplaces/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/news/2018/05/08/beacon-expands-to-deliver-convenient-access/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/news/2018/06/01/notice-of-data-privacy-event/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/non-surgical-weight-loss-options/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/notices/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/nuclear-medicine/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/occupational-nursing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/occupational-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-care-at-beacon/": [
      "div.wp-video-popup-wrapper",
      "a.wp-video-popup",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-care-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-education-and-resources/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-oncology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-specialties/": [
      "div.blog-three-up > div:nth-child(1) > div:nth-child(1)",
      "div.blog-three-up > div:nth-child(1) > a:nth-child(1)",
      "div.blog-three-up > div:nth-child(2) > div:nth-child(1)",
      "div.blog-three-up > div:nth-child(2) > a:nth-child(1)",
      "div.wp-video-popup-wrapper",
      "a.wp-video-popup",
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-specialties/shoulder-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/orthopedic-trauma-surgery/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/outpatient-rehabilitation-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/paid-time-off/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pain-treatment-options/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/palliative-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/paragon-clinics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/parking/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patient-care-concerns/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patient-guide-to-surveys-and-ratings/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patient-privacy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patient-rights-and-responsibilities/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patient-safety-and-security/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patients-and-visitors/digital-registration/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patients-and-visitors/facility-dogs/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patients-and-visitors/room-service/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/patients-and-visitors/visiting-hours-policies/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/paws-program/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pediatric-hematology-and-oncology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pediatrics-education-and-support/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/physical-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/physical-therapy/athletic-training-and-physical-therapy-whats-the-difference/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/post-traumatic-stress-disorder/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/psychosis/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/pulmonary-rehabilitation/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/radiation-oncology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/radiology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/recreational-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/rehabilitation-service-locations/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/reportable-events/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/schizophrenia/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/scholarships-and-tuition-reimbursement/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/maternity/bremen-obstetrics/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/attention-deficit-hyperactivity-disorder-adhd/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/mental-and-behavioral-health-care/bipolar-disorder/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/services/sports-surgeries/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/shoulder-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/sleep-centers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/sleep-disorders-care-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/speech-therapy/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/spiritual-care/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/sports-medicine-clinic/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/sports-medicine/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/sprains-chronic-pain/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/spravato-nasal-spray/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/stop-bang-evaluation/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/strategic-initiatives/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/suicide-prevention-and-psychiatric-emergency-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/surgery-services-and-procedures/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/surgery/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/surgical-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/swing-bed-program/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/temporary-medical-staffing/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/the-benefits-of-balloon-sinuplasty-technology/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/the-daisy-award-for-extraordinary-nurses/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/the-sunshine-award-nominate-a-beacon-associate-who-shines/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/three-rivers-health-birthing-center/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/three-rivers-health-storm-recovery/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/three-rivers-health-volunteer-opportunities/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/transcranial-magnetic-stimulation/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/trauma-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/treatment-options-for-heavy-menstrual-bleeding/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/treatment-options-for-sleep-disorders/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/types-of-sleep-disorders/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/ultrasound/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/volunteer-at-beacon-health-system/elkhart-general-hospital-volunteers/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/website-privacy-statement/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/wellness/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/what-is-endometriosis/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/what-is-overactive-bladder/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/where-to-go/getcoronavirus-covid-19/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/workplace-wiki/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/wound-care-2/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/wound-care-services-and-procedures/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/wound-care-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/x-ray-services/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/your-beacon-benefits/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/your-behavioral-health-care-team/": [
      "div.geo-modal"
    ],
    "https://www.beaconhealthsystem.org/your-path-to-healing/": [
      "div.geo-modal"
    ]
  }
};

const parsers = {
  'alert-banner': alertBannerParser,
  'breadcrumbs': breadcrumbsParser,
  'cards-teaser': cardsTeaserParser,
  'columns-media': columnsMediaParser,
  'accordion-faq': accordionFaqParser,
  'location-cards': locationCardsParser,
  'cta-callout': ctaCalloutParser,
  'photo-gallery': photoGalleryParser,
  'article-list': articleListParser,
  'cards-provider': cardsProviderParser,
  'event-list': eventListParser,
  'event-details': eventDetailsParser,
  'table': tableParser,
  'columns-tiles': columnsTilesParser,
  'embed-video': embedVideoParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [beaconSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [beaconButtonsTransformer, beaconCleanupTransformer, beaconEventsTransformer, beaconLinksTransformer, beaconNewsTransformer, beaconWiringTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  // Live page hook (run by run-bulk-import before the transform): transformers may expose an async
  // onLoad (e.g. scroll lazily rendered Yext lists into the DOM).
  onLoad: async (payload) => {
    for (const fn of transformers) {
      if (typeof fn.onLoad === 'function') {
        try { await fn.onLoad(payload); } catch (e) { console.error('Transformer onLoad failed:', e); }
      }
    }
  },
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    // Transformers may extend the page metadata block (e.g. news post Date/Author/Category/Tags).
    executeTransformers('afterMetadata', main, payload);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    // document names over 100 characters are cut at a whole word (links/rewrite.js limitPath)
    const path = limitPath(WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath));

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
        // Wire Blocks: dynamic blocks moved to the wiring sheet (beacon-wiring transformer)
        wiringVersion: 1,
        wiring: params.wiring || [],
        // beacon-links: links that stay on the source (unresolved / dead / unknown location)
        unresolvedLinks: params.unresolvedLinks || [],
      },
    }, ...params.fragments];
  },
};
