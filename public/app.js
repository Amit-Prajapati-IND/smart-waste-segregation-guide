/**
 * GLA University Smart Waste Segregation Guide
 * Pure Vanilla JavaScript client with:
 * - User Authentication (Sign In / Create Account / Demo Quick-Fill / Logout)
 * - 3-Mode Theme Switcher (Eco Light, Campus Dark, High Contrast)
 * - Multilingual UI (en, hi, ta, bn) with canonical category preservation
 * - Shared /api/* contract + defensive Preview Mode fallback + safe storage wrapper
 */

const STORAGE_KEY = 'gla_eco_guide_preview_v2';
const AUTH_TOKEN_KEY = 'gla_eco_guide_token_v1';
const AUTH_USER_KEY = 'gla_eco_guide_user_v1';
const THEME_KEY = 'gla_eco_guide_theme_v1';
const LANG_KEY = 'gla_eco_guide_lang_v1';

/* ==========================================================================
   TRANSLATIONS (EN, HI, TA, BN)
   ========================================================================== */

const I18N = {
  en: {
    skip_to_content: 'Skip to main content',
    nav_search: 'Search Waste',
    nav_guide: 'Item Guide',
    nav_bins: 'Bin Locations',
    nav_suggest: 'Suggest an Item',
    label_theme: 'Theme',
    theme_light: 'Eco Light',
    theme_dark: 'Campus Dark',
    theme_contrast: 'High Contrast',
    label_language: 'Language',
    guest_badge: 'Guest Mode (Read & Search)',
    btn_signin_register: 'Sign In / Register',
    btn_logout: 'Logout',
    role_resident: 'Campus Resident',
    role_volunteer: 'Housekeeping Volunteer',
    preview_tag: 'Frontend Preview Mode',
    preview_text:
      'Backend API not detected — running with pre-seeded GLA University sample data and local browser storage.',
    preview_reset: 'Reset Sample Data',
    search_kicker: 'GLA University Campus Waste Directory',
    search_title: 'Check the right campus bin before you toss it.',
    search_lead:
      'Look up any everyday campus item to see official GLA disposal rules, nearby bin stations, and clear uncertainty notices whenever an estimate relies on AI guidance.',
    search_input_label: 'Search a waste item',
    search_placeholder:
      'Try banana peel, plastic water bottle, old AA battery, or greasy pizza box',
    search_btn: 'Search Item',
    search_err_empty:
      'Please enter a waste item name (for example: banana peel or greasy pizza box).',
    search_loading: 'Checking official GLA campus rules and matching bin locations...',
    search_result_for: 'Search result for',
    quick_examples: 'Quick examples:',
    verified_title: 'Official Campus-Verified Rule — High Certainty',
    verified_desc:
      'Reviewed by GLA University Housekeeping Services and approved for campus waste streams.',
    ai_title: 'AI-Assisted Estimate — Uncertainty Notice',
    ai_confidence_prefix: 'Confidence:',
    conf_high: 'High',
    conf_medium: 'Medium',
    conf_low: 'Low',
    btn_suggest_verification: 'Suggest This Item for Official Campus Verification',
    label_instructions: 'Campus-Approved Disposal Instructions',
    label_matching_bins: 'Matching Campus Bins',
    btn_browse_all_bins: 'Browse all campus bin locations',
    no_matching_bins_title: 'No category-matched station listed',
    no_matching_bins_desc: 'Check the Bin Locations tab or contact campus housekeeping.',
    guide_kicker: 'Official Segregation Index',
    guide_title: 'Campus Item Guide',
    guide_filter_label: 'Filter items by keyword',
    guide_filter_placeholder: 'Filter items or instructions...',
    guide_empty:
      'No official campus items match your current filter. Try clearing the search box or switching to "All".',
    guide_verified_meta: 'Official Campus-Verified',
    guide_rule_prefix: 'Rule',
    guide_notice_guest_title: 'Read-Only Official Directory (Guest Mode)',
    guide_notice_guest_copy:
      'Guests and Campus Residents have read-only access to verified campus waste rules. Sign in to submit missing items for Housekeeping Volunteer review.',
    guide_notice_resident_title: 'Read-Only Official Directory (Campus Resident)',
    guide_notice_resident_copy:
      'Official campus waste rules are read-only for Campus Residents and curated by Housekeeping Volunteers to keep recycling streams uncontaminated.',
    guide_notice_volunteer_title: 'Housekeeping Volunteer Mode — Curation Enabled',
    guide_notice_volunteer_copy:
      'Official waste items remain protected here while browsing. To add a new official rule, approve pending resident requests on the Suggest an Item page.',
    bins_kicker: 'GLA University Facilities',
    bins_title: 'Campus Bin Locations',
    bins_lead:
      'Filter campus collection stations by accepted waste stream to locate the nearest Green Wet-Waste, Blue Dry-Waste, Purple E-Waste, or Red Hazardous bin.',
    bins_empty: 'No campus bin stations match this category. Select "All" to view every station.',
    cat_all: 'All',
    cat_wet: 'Wet Waste',
    cat_dry: 'Dry Waste',
    cat_ewaste: 'E-Waste',
    cat_hazard: 'Hazardous Waste',
    cat_hazard_sanitary: 'Hazardous/Sanitary Waste',
    bin_green: 'Green Bin',
    bin_blue: 'Blue Bin',
    bin_purple: 'Purple Drop Box',
    bin_red: 'Red Bin',
    stream_wet_desc: 'Food scraps, peels, garden trimmings, and compostable organics.',
    stream_dry_desc: 'Clean plastics, unsoiled paper, cardboard, metal cans, and dry packaging.',
    stream_ewaste_desc: 'Batteries, chargers, cables, bulbs, and electronic accessories.',
    stream_hazard_desc: 'Expired medicines, sanitary waste, sharps, and chemical containers.',
    suggest_kicker: 'Community Verification Pipeline',
    suggest_title: 'Suggest an Item',
    suggest_form_heading: 'Request Official Campus Review',
    suggest_form_subcopy:
      'Found an item on campus without a clear rule? Submit it here so Housekeeping Volunteers can verify its category and disposal instructions.',
    suggest_guest_title: 'Sign in required to submit suggestions',
    suggest_guest_copy:
      'Guest Mode lets you search items and locate campus bins freely. Sign in with your Campus ID or create an account to submit missing waste items.',
    btn_signin_to_submit: 'Sign In to Submit',
    field_campus_id: 'Campus ID',
    field_item_name: 'Item Name',
    field_item_placeholder: 'e.g., Greasy pizza box or paper coffee cup',
    field_notes: 'Campus Location & Context Notes',
    field_notes_placeholder:
      'Where is this item found on campus, and what material or residue makes disposal confusing?',
    field_password: 'Password',
    field_full_name: 'Full Name',
    field_role: 'Campus Role',
    btn_submit_suggestion: 'Submit Suggestion',
    suggestions_list_heading: 'Submitted Campus Suggestions',
    suggestions_role_guest:
      'Viewing in Guest Mode (read-only). Sign in as a Campus Resident to submit items, or as a Housekeeping Volunteer to approve pending rules.',
    suggestions_role_resident:
      'Viewing as Campus Resident (read-only status). Only Housekeeping Volunteers can approve pending items into the official guide.',
    suggestions_role_volunteer:
      'Housekeeping Volunteer mode active: you can approve pending suggestions into the official Campus Item Guide.',
    col_campus_id: 'Campus ID',
    col_item_name: 'Item Name',
    col_notes: 'Notes',
    col_status: 'Status',
    col_action: 'Action',
    status_pending: 'pending',
    status_approved: 'approved',
    btn_approve_add: 'Approve & Add to Official Guide',
    label_added_to_guide: 'Added to Guide',
    suggestions_empty: 'No campus suggestions have been submitted yet.',
    auth_modal_kicker: 'GLA University Access',
    auth_modal_title: 'Sign In or Create Account',
    auth_tab_signin: 'Sign In',
    auth_tab_register: 'Create Account',
    auth_demo_label: 'Demo credentials for quick testing:',
    auth_demo_resident: 'Quick Fill Demo Resident (GLA2026)',
    auth_demo_volunteer: 'Quick Fill Demo Volunteer (VOL001)',
    auth_btn_signin: 'Sign In',
    auth_btn_create: 'Create Account',
    btn_cancel: 'Cancel',
    modal_approve_kicker: 'Housekeeping Volunteer Review',
    modal_approve_title: 'Approve & Add to Official Guide',
    modal_suggested_item: 'Suggested Item',
    modal_submitted_by: 'Submitted By',
    modal_resident_notes: 'Resident Notes',
    modal_official_category: 'Official Waste Category',
    modal_select_category: 'Select waste category...',
    modal_disposal_instructions: 'Campus-Approved Disposal Instructions',
    modal_instructions_placeholder:
      'Write clear instructions telling residents which bin to use and any preparation required.',
    btn_publish_rule: 'Publish Official Rule',
    footer_brand: 'GLA University · Smart Waste Segregation Guide',
    footer_tagline:
      'Verified campus rules and transparent uncertainty notices for cleaner recycling streams',
    err_campus_id_min: 'Campus ID is required (3-30 characters, e.g., GLA2026).',
    err_name_len: 'Full name must be 2-60 characters.',
    err_password_min: 'Password must be at least 6 characters.',
    err_item_name_min: 'Please enter the waste item name (at least 2 characters).',
    err_notes_min: 'Please include brief campus context (at least 5 characters).',
    err_select_category: 'Select an official waste category.',
    err_instructions_min: 'Provide clear campus disposal instructions (at least 8 characters).',
  },
  hi: {
    skip_to_content: 'मुख्य सामग्री पर जाएं',
    nav_search: 'कचरा खोजें',
    nav_guide: 'आइटम गाइड',
    nav_bins: 'बिन स्थान',
    nav_suggest: 'आइटम सुझाएं',
    label_theme: 'थीम',
    theme_light: 'इको लाइट',
    theme_dark: 'कैंपस डार्क',
    theme_contrast: 'हाई कंट्रास्ट',
    label_language: 'भाषा',
    guest_badge: 'अतिथि मोड (पढ़ें और खोजें)',
    btn_signin_register: 'साइन इन / रजिस्टर',
    btn_logout: 'लॉगआउट',
    role_resident: 'कैंपस निवासी',
    role_volunteer: 'हाउसकीपिंग स्वयंसेवक',
    preview_tag: 'फ्रंटएंड प्रीव्यू मोड',
    preview_text:
      'बैकएंड API जुड़ा नहीं है — GLA विश्वविद्यालय के नमूना डेटा और लोकल ब्राउज़र स्टोरेज के साथ चल रहा है।',
    preview_reset: 'डेटा रीसेट करें',
    search_kicker: 'GLA विश्वविद्यालय कैंपस कचरा निर्देशिका',
    search_title: 'फेंकने से पहले सही कैंपस बिन जांचें।',
    search_lead:
      'आधिकारिक GLA निपटान नियम, नजदीकी बिन स्थान, और AI अनुमान होने पर स्पष्ट अनिश्चितता सूचना देखने के लिए कोई भी आइटम खोजें।',
    search_input_label: 'कचरा आइटम खोजें',
    search_placeholder:
      'जैसे: banana peel, plastic water bottle, old AA battery, या greasy pizza box',
    search_btn: 'खोजें',
    search_err_empty: 'कृपया कचरा आइटम का नाम दर्ज करें (जैसे: banana peel)।',
    search_loading: 'आधिकारिक GLA नियम और बिन स्थान जांचे जा रहे हैं...',
    search_result_for: 'खोज परिणाम:',
    quick_examples: 'त्वरित उदाहरण:',
    verified_title: 'आधिकारिक कैंपस-सत्यापित नियम — उच्च निश्चितता',
    verified_desc:
      'GLA विश्वविद्यालय हाउसकीपिंग सेवा द्वारा समीक्षित और कैंपस कचरा धाराओं के लिए स्वीकृत।',
    ai_title: 'AI-सहायता प्राप्त अनुमान — अनिश्चितता सूचना',
    ai_confidence_prefix: 'विश्वास स्तर:',
    conf_high: 'उच्च',
    conf_medium: 'मध्यम',
    conf_low: 'कम',
    btn_suggest_verification: 'आधिकारिक सत्यापन के लिए इस आइटम का सुझाव दें',
    label_instructions: 'कैंपस-स्वीकृत निपटान निर्देश',
    label_matching_bins: 'मिलान वाले कैंपस बिन',
    btn_browse_all_bins: 'सभी कैंपस बिन स्थान देखें',
    no_matching_bins_title: 'कोई मेल खाने वाला स्टेशन सूचीबद्ध नहीं',
    no_matching_bins_desc: 'बिन स्थान टैब देखें या हाउसकीपिंग से संपर्क करें।',
    guide_kicker: 'आधिकारिक पृथक्करण सूची',
    guide_title: 'कैंपस आइटम गाइड',
    guide_filter_label: 'कीवर्ड से फ़िल्टर करें',
    guide_filter_placeholder: 'आइटम या निर्देश फ़िल्टर करें...',
    guide_empty: 'आपके फ़िल्टर से कोई आधिकारिक आइटम मेल नहीं खाता।',
    guide_verified_meta: 'कैंपस-सत्यापित',
    guide_rule_prefix: 'नियम',
    guide_notice_guest_title: 'केवल-पढ़ने योग्य आधिकारिक निर्देशिका (अतिथि मोड)',
    guide_notice_guest_copy:
      'अतिथियों और कैंपस निवासियों के लिए आधिकारिक नियम केवल-पढ़ने योग्य हैं। नया आइटम सुझाने के लिए साइन इन करें।',
    guide_notice_resident_title: 'केवल-पढ़ने योग्य आधिकारिक निर्देशिका (कैंपस निवासी)',
    guide_notice_resident_copy:
      'रीसाइक्लिंग को शुद्ध रखने के लिए आधिकारिक नियम कैंपस निवासियों हेतु केवल-पढ़ने योग्य हैं और हाउसकीपिंग स्वयंसेवकों द्वारा प्रबंधित हैं।',
    guide_notice_volunteer_title: 'हाउसकीपिंग स्वयंसेवक मोड — प्रबंधन सक्रिय',
    guide_notice_volunteer_copy:
      'नया आधिकारिक नियम जोड़ने के लिए "आइटम सुझाएं" पृष्ठ पर लंबित सुझावों को स्वीकृत करें।',
    bins_kicker: 'GLA विश्वविद्यालय सुविधाएं',
    bins_title: 'कैंपस बिन स्थान',
    bins_lead:
      'नजदीकी हरा गीला-कचरा, नीला सूखा-कचरा, बैंगनी ई-कचरा, या लाल खतरनाक बिन खोजने के लिए श्रेणी चुनें।',
    bins_empty: 'इस श्रेणी के लिए कोई कैंपस बिन स्टेशन नहीं मिला।',
    cat_all: 'सभी',
    cat_wet: 'गीला कचरा',
    cat_dry: 'सूखा कचरा',
    cat_ewaste: 'ई-कचरा',
    cat_hazard: 'खतरनाक कचरा',
    cat_hazard_sanitary: 'खतरनाक/सैनिटरी कचरा',
    bin_green: 'हरा बिन',
    bin_blue: 'नीला बिन',
    bin_purple: 'बैंगनी बॉक्स',
    bin_red: 'लाल बिन',
    stream_wet_desc: 'खाद्य अपशिष्ट, छिलके, और जैविक खाद सामग्री।',
    stream_dry_desc: 'साफ प्लास्टिक, सूखा कागज़, गत्ता, और धातु के डिब्बे।',
    stream_ewaste_desc: 'बैटरी, चार्जर, केबल, बल्ब, और इलेक्ट्रॉनिक सामान।',
    stream_hazard_desc: 'एक्सपायर्ड दवाइयां, सैनिटरी कचरा, और रासायनिक कंटेनर।',
    suggest_kicker: 'सामुदायिक सत्यापन पाइपलाइन',
    suggest_title: 'आइटम सुझाएं',
    suggest_form_heading: 'आधिकारिक कैंपस समीक्षा का अनुरोध करें',
    suggest_form_subcopy:
      'कैंपस में ऐसा आइटम मिला जिसका नियम स्पष्ट नहीं है? इसे यहां सबमिट करें ताकि स्वयंसेवक सत्यापित कर सकें।',
    suggest_guest_title: 'सुझाव सबमिट करने के लिए साइन इन आवश्यक है',
    suggest_guest_copy:
      'अतिथि मोड में आप खोज और बिन स्थान देख सकते हैं। नया आइटम सुझाने के लिए अपने कैंपस आईडी से साइन इन करें।',
    btn_signin_to_submit: 'सबमिट करने के लिए साइन इन करें',
    field_campus_id: 'कैंपस आईडी',
    field_item_name: 'आइटम का नाम',
    field_item_placeholder: 'जैसे: Greasy pizza box या paper coffee cup',
    field_notes: 'कैंपस स्थान और संदर्भ नोट्स',
    field_notes_placeholder: 'यह कैंपस में कहां मिला और निपटान में क्या भ्रम है?',
    field_password: 'पासवर्ड',
    field_full_name: 'पूरा नाम',
    field_role: 'कैंपस भूमिका',
    btn_submit_suggestion: 'सुझाव सबमिट करें',
    suggestions_list_heading: 'सबमिट किए गए कैंपस सुझाव',
    suggestions_role_guest:
      'अतिथि मोड (केवल-पढ़ने योग्य)। सुझाव भेजने के लिए साइन इन करें या स्वीकृति हेतु स्वयंसेवक के रूप में लॉगिन करें।',
    suggestions_role_resident:
      'कैंपस निवासी के रूप में देख रहे हैं। केवल हाउसकीपिंग स्वयंसेवक ही लंबित सुझाव स्वीकृत कर सकते हैं।',
    suggestions_role_volunteer:
      'हाउसकीपिंग स्वयंसेवक मोड सक्रिय: आप लंबित सुझावों को आधिकारिक गाइड में जोड़ सकते हैं।',
    col_campus_id: 'कैंपस आईडी',
    col_item_name: 'आइटम',
    col_notes: 'नोट्स',
    col_status: 'स्थिति',
    col_action: 'कार्रवाई',
    status_pending: 'लंबित',
    status_approved: 'स्वीकृत',
    btn_approve_add: 'स्वीकृत करें और गाइड में जोड़ें',
    label_added_to_guide: 'गाइड में जोड़ा गया',
    suggestions_empty: 'अभी तक कोई कैंपस सुझाव सबमिट नहीं हुआ है।',
    auth_modal_kicker: 'GLA विश्वविद्यालय लॉगिन',
    auth_modal_title: 'साइन इन करें या खाता बनाएं',
    auth_tab_signin: 'साइन इन',
    auth_tab_register: 'खाता बनाएं',
    auth_demo_label: 'त्वरित परीक्षण के लिए डेमो लॉगिन:',
    auth_demo_resident: 'डेमो निवासी भरें (GLA2026)',
    auth_demo_volunteer: 'डेमो स्वयंसेवक भरें (VOL001)',
    auth_btn_signin: 'साइन इन',
    auth_btn_create: 'खाता बनाएं',
    btn_cancel: 'रद्द करें',
    modal_approve_kicker: 'हाउसकीपिंग स्वयंसेवक समीक्षा',
    modal_approve_title: 'स्वीकृत करें और आधिकारिक गाइड में जोड़ें',
    modal_suggested_item: 'सुझाया गया आइटम',
    modal_submitted_by: 'प्रस्तुतकर्ता',
    modal_resident_notes: 'निवासी के नोट्स',
    modal_official_category: 'आधिकारिक कचरा श्रेणी',
    modal_select_category: 'कचरा श्रेणी चुनें...',
    modal_disposal_instructions: 'कैंपस-स्वीकृत निपटान निर्देश',
    modal_instructions_placeholder: 'स्पष्ट निर्देश लिखें कि किस बिन का उपयोग करें।',
    btn_publish_rule: 'आधिकारिक नियम प्रकाशित करें',
    footer_brand: 'GLA विश्वविद्यालय · स्मार्ट कचरा पृथक्करण गाइड',
    footer_tagline: 'स्वच्छ रीसाइक्लिंग के लिए सत्यापित नियम और पारदर्शी अनिश्चितता सूचनाएं',
    err_campus_id_min: 'कैंपस आईडी आवश्यक है (3-30 अक्षर, जैसे GLA2026)।',
    err_name_len: 'पूरा नाम 2-60 अक्षरों का होना चाहिए।',
    err_password_min: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    err_item_name_min: 'कृपया आइटम का नाम दर्ज करें (कम से कम 2 अक्षर)।',
    err_notes_min: 'कृपया संक्षिप्त कैंपस संदर्भ लिखें (कम से कम 5 अक्षर)।',
    err_select_category: 'कृपया आधिकारिक कचरा श्रेणी चुनें।',
    err_instructions_min: 'स्पष्ट निपटान निर्देश लिखें (कम से कम 8 अक्षर)।',
  },
  ta: {
    skip_to_content: 'முதன்மை உள்ளடக்கத்திற்கு செல்லவும்',
    nav_search: 'குப்பை தேடல்',
    nav_guide: 'பொருள் வழிகாட்டி',
    nav_bins: 'தொட்டி இடங்கள்',
    nav_suggest: 'பொருள் பரிந்துரை',
    label_theme: 'தீம்',
    theme_light: 'ஈக்கோ லைட்',
    theme_dark: 'வளாக இருள்',
    theme_contrast: 'உயர் மாறுபாடு',
    label_language: 'மொழி',
    guest_badge: 'விருந்தினர் நிலை (படிக்க & தேட)',
    btn_signin_register: 'உள்நுழை / பதிவு',
    btn_logout: 'வெளியேறு',
    role_resident: 'வளாக குடியிருப்பாளர்',
    role_volunteer: 'தூய்மை தன்னார்வலர்',
    preview_tag: 'முன்னோட்ட நிலை',
    preview_text:
      'பின்தள API இணைக்கப்படவில்லை — GLA பல்கலைக்கழக மாதிரி தரவு மற்றும் உலாவி சேமிப்பகத்தில் இயங்குகிறது.',
    preview_reset: 'தரவை மீட்டமை',
    search_kicker: 'GLA பல்கலைக்கழக வளாக கழிவு வழிகாட்டி',
    search_title: 'வீசுவதற்கு முன் சரியான வளாக தொட்டியை சரிபார்க்கவும்.',
    search_lead:
      'அதிகாரப்பூர்வ GLA கழிவு விதிகள், அருகிலுள்ள தொட்டிகள் மற்றும் AI மதிப்பீடுகளுக்கான நிச்சயமற்ற அறிவிப்புகளை பார்க்கவும்.',
    search_input_label: 'கழிவு பொருளை தேடவும்',
    search_placeholder:
      'எ.கா: banana peel, plastic water bottle, old AA battery, greasy pizza box',
    search_btn: 'தேடு',
    search_err_empty: 'தயவுசெய்து ஒரு கழிவு பொருளின் பெயரை உள்ளிடவும்.',
    search_loading: 'அதிகாரப்பூர்வ GLA விதிகள் மற்றும் தொட்டிகள் சரிபார்க்கப்படுகின்றன...',
    search_result_for: 'தேடல் முடிவு:',
    quick_examples: 'விரைவு உதாரணங்கள்:',
    verified_title: 'அதிகாரப்பூர்வ வளாக சரிபார்க்கப்பட்ட விதி — அதிக உறுதி',
    verified_desc:
      'GLA பல்கலைக்கழக தூய்மை சேவையால் மதிப்பாய்வு செய்யப்பட்டு அங்கீகரிக்கப்பட்டது.',
    ai_title: 'AI உதவி மதிப்பீடு — நிச்சயமற்ற அறிவிப்பு',
    ai_confidence_prefix: 'நம்பகத்தன்மை:',
    conf_high: 'உயர்',
    conf_medium: 'நடுத்தர',
    conf_low: 'குறைவு',
    btn_suggest_verification: 'அதிகாரப்பூர்வ சரிபார்ப்பிற்கு பரிந்துரைக்கவும்',
    label_instructions: 'வளாக அங்கீகரிக்கப்பட்ட அகற்றும் வழிமுறைகள்',
    label_matching_bins: 'பொருந்தும் வளாக தொட்டிகள்',
    btn_browse_all_bins: 'அனைத்து வளாக தொட்டி இடங்களையும் காண்க',
    no_matching_bins_title: 'பொருந்தும் தொட்டி பட்டியலிடப்படவில்லை',
    no_matching_bins_desc: 'தொட்டி இடங்கள் பகுதியை பார்க்கவும் அல்லது தூய்மை குழுவை தொடர்பு கொள்ளவும்.',
    guide_kicker: 'அதிகாரப்பூர்வ பிரிப்பு அட்டவணை',
    guide_title: 'வளாக பொருள் வழிகாட்டி',
    guide_filter_label: 'சொல் மூலம் வடிகட்டவும்',
    guide_filter_placeholder: 'பொருட்கள் அல்லது வழிமுறைகளை தேடுங்கள்...',
    guide_empty: 'உங்கள் வடிகட்டலுக்கு பொருந்தும் பொருட்கள் இல்லை.',
    guide_verified_meta: 'வளாகம் சரிபார்த்தது',
    guide_rule_prefix: 'விதி',
    guide_notice_guest_title: 'படிக்க மட்டும் அதிகாரப்பூர்வ வழிகாட்டி (விருந்தினர் நிலை)',
    guide_notice_guest_copy:
      'விருந்தினர்கள் மற்றும் குடியிருப்பாளர்கள் அதிகாரப்பூர்வ விதிகளை படிக்க மட்டுமே முடியும். புதிய பொருட்களை பரிந்துரைக்க உள்நுழையவும்.',
    guide_notice_resident_title: 'படிக்க மட்டும் அதிகாரப்பூர்வ வழிகாட்டி (குடியிருப்பாளர்)',
    guide_notice_resident_copy:
      'மறுசுழற்சி தூய்மையை காக்க அதிகாரப்பூர்வ விதிகள் தன்னார்வலர்களால் மட்டுமே புதுப்பிக்கப்படுகின்றன.',
    guide_notice_volunteer_title: 'தூய்மை தன்னார்வலர் நிலை — மேலாண்மை செயல்படுத்தப்பட்டது',
    guide_notice_volunteer_copy:
      'புதிய விதியை சேர்க்க "பொருள் பரிந்துரை" பக்கத்தில் நிலுவை கோரிக்கைகளை அங்கீகரிக்கவும்.',
    bins_kicker: 'GLA பல்கலைக்கழக வசதிகள்',
    bins_title: 'வளாக தொட்டி இடங்கள்',
    bins_lead:
      'பச்சை ஈரக்கழிவு, நீல உலர் கழிவு, ஊதா மின்-கழிவு அல்லது சிவப்பு அபாயகர தொட்டிகளை கண்டறிய வடிகட்டவும்.',
    bins_empty: 'இந்த வகைக்கு வளாக தொட்டிகள் எதுவும் இல்லை.',
    cat_all: 'அனைத்தும்',
    cat_wet: 'ஈரக் கழிவு',
    cat_dry: 'உலர் கழிவு',
    cat_ewaste: 'மின் கழிவு',
    cat_hazard: 'அபாயகர கழிவு',
    cat_hazard_sanitary: 'அபாயகர / சுகாதார கழிவு',
    bin_green: 'பச்சை தொட்டி',
    bin_blue: 'நீல தொட்டி',
    bin_purple: 'ஊதா பெட்டி',
    bin_red: 'சிவப்பு தொட்டி',
    stream_wet_desc: 'உணவு கழிவுகள், தோல்கள் மற்றும் மக்கும் கரிமப் பொருட்கள்.',
    stream_dry_desc: 'சுத்தமான பிளாஸ்டிக், காகிதம், அட்டை மற்றும் உலோக டப்பாக்கள்.',
    stream_ewaste_desc: 'பேட்டரிகள், சார்ஜர்கள், கேபிள்கள் மற்றும் மின்னணு பொருட்கள்.',
    stream_hazard_desc: 'காலாவதியான மருந்துகள், சுகாதார மற்றும் ரசாயன கழிவுகள்.',
    suggest_kicker: 'சமூக சரிபார்ப்பு செயல்முறை',
    suggest_title: 'பொருள் பரிந்துரை',
    suggest_form_heading: 'அதிகாரப்பூர்வ வளாக மதிப்பாய்வை கோருங்கள்',
    suggest_form_subcopy:
      'தெளிவான விதி இல்லாத பொருளை கண்டீர்களா? தன்னார்வலர்கள் சரிபார்க்க இங்கே சமர்ப்பிக்கவும்.',
    suggest_guest_title: 'பரிந்துரை சமர்ப்பிக்க உள்நுழைவு தேவை',
    suggest_guest_copy:
      'விருந்தினர் நிலையில் தேடலும் தொட்டி இடங்களும் இலவசமாக பார்க்கலாம். பரிந்துரைக்க உங்கள் வளாக ஐடியுடன் உள்நுழையவும்.',
    btn_signin_to_submit: 'சமர்ப்பிக்க உள்நுழையவும்',
    field_campus_id: 'வளாக ஐடி',
    field_item_name: 'பொருளின் பெயர்',
    field_item_placeholder: 'எ.கா: Greasy pizza box',
    field_notes: 'வளாக இடம் மற்றும் குறிப்புகள்',
    field_notes_placeholder: 'வளாகத்தில் எங்கு கிடைத்தது, ஏன் குழப்பமாக உள்ளது?',
    field_password: 'கடவுச்சொல்',
    field_full_name: 'முழு பெயர்',
    field_role: 'வளாக பங்கு',
    btn_submit_suggestion: 'பரிந்துரையை சமர்ப்பி',
    suggestions_list_heading: 'சமர்ப்பிக்கப்பட்ட வளாக பரிந்துரைகள்',
    suggestions_role_guest:
      'விருந்தினர் நிலை (படிக்க மட்டும்). சமர்ப்பிக்க உள்நுழையவும் அல்லது அங்கீகரிக்க தன்னார்வலராக உள்நுழையவும்.',
    suggestions_role_resident:
      'குடியிருப்பாளர் நிலை. தூய்மை தன்னார்வலர்கள் மட்டுமே நிலுவை பொருட்களை அங்கீகரிக்க முடியும்.',
    suggestions_role_volunteer:
      'தன்னார்வலர் நிலை: நிலுவை பரிந்துரைகளை அதிகாரப்பூர்வ வழிகாட்டியில் சேர்க்கலாம்.',
    col_campus_id: 'வளாக ஐடி',
    col_item_name: 'பொருள்',
    col_notes: 'குறிப்புகள்',
    col_status: 'நிலை',
    col_action: 'செயல்',
    status_pending: 'நிலுவையில்',
    status_approved: 'அங்கீகரிக்கப்பட்டது',
    btn_approve_add: 'அங்கீகரித்து வழிகாட்டியில் சேர்',
    label_added_to_guide: 'வழிகாட்டியில் சேர்க்கப்பட்டது',
    suggestions_empty: 'இதுவரை பரிந்துரைகள் எதுவும் சமர்ப்பிக்கப்படவில்லை.',
    auth_modal_kicker: 'GLA பல்கலைக்கழக அணுகல்',
    auth_modal_title: 'உள்நுழை அல்லது கணக்கு உருவாக்கு',
    auth_tab_signin: 'உள்நுழை',
    auth_tab_register: 'கணக்கு உருவாக்கு',
    auth_demo_label: 'விரைவு சோதனைக்கான டெமோ கணக்குகள்:',
    auth_demo_resident: 'டெமோ குடியிருப்பாளர் (GLA2026)',
    auth_demo_volunteer: 'டெமோ தன்னார்வலர் (VOL001)',
    auth_btn_signin: 'உள்நுழை',
    auth_btn_create: 'கணக்கு உருவாக்கு',
    btn_cancel: 'ரத்து செய்',
    modal_approve_kicker: 'தூய்மை தன்னார்வலர் மதிப்பாய்வு',
    modal_approve_title: 'அங்கீகரித்து அதிகாரப்பூர்வ வழிகாட்டியில் சேர்',
    modal_suggested_item: 'பரிந்துரைக்கப்பட்ட பொருள்',
    modal_submitted_by: 'சமர்ப்பித்தவர்',
    modal_resident_notes: 'குடியிருப்பாளர் குறிப்புகள்',
    modal_official_category: 'அதிகாரப்பூர்வ கழிவு வகை',
    modal_select_category: 'வகையை தேர்ந்தெடுக்கவும்...',
    modal_disposal_instructions: 'வளாக அங்கீகரிக்கப்பட்ட வழிமுறைகள்',
    modal_instructions_placeholder: 'எந்த தொட்டியில் போட வேண்டும் என்பதை தெளிவாக எழுதுங்கள்.',
    btn_publish_rule: 'விதியை வெளியிடு',
    footer_brand: 'GLA பல்கலைக்கழகம் · ஸ்மார்ட் கழிவு பிரிப்பு வழிகாட்டி',
    footer_tagline: 'தூய மறுசுழற்சிக்கான சரிபார்க்கப்பட்ட விதிகள் மற்றும் வெளிப்படையான அறிவிப்புகள்',
    err_campus_id_min: 'வளாக ஐடி தேவை (3-30 எழுத்துகள், எ.கா GLA2026).',
    err_name_len: 'முழு பெயர் 2-60 எழுத்துகளாக இருக்க வேண்டும்.',
    err_password_min: 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.',
    err_item_name_min: 'பொருளின் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துகள்).',
    err_notes_min: 'குறுகிய வளாக குறிப்பை உள்ளிடவும் (குறைந்தது 5 எழுத்துகள்).',
    err_select_category: 'அதிகாரப்பூர்வ கழிவு வகையை தேர்ந்தெடுக்கவும்.',
    err_instructions_min: 'தெளிவான வழிமுறைகளை வழங்கவும் (குறைந்தது 8 எழுத்துகள்).',
  },
  bn: {
    skip_to_content: 'মূল বিষয়বস্তুতে যান',
    nav_search: 'বর্জ্য খুঁজুন',
    nav_guide: 'আইটেম গাইড',
    nav_bins: 'বিনের অবস্থান',
    nav_suggest: 'আইটেম প্রস্তাব করুন',
    label_theme: 'থিম',
    theme_light: 'ইকো লাইট',
    theme_dark: 'ক্যাম্পাস ডার্ক',
    theme_contrast: 'হাই কনট্রাস্ট',
    label_language: 'ভাষা',
    guest_badge: 'অতিথি মোড (পড়ুন ও খুঁজুন)',
    btn_signin_register: 'সাইন ইন / নিবন্ধন',
    btn_logout: 'লগআউট',
    role_resident: 'ক্যাম্পাস বাসিন্দা',
    role_volunteer: 'হাউসকিপিং স্বেচ্ছাসেবক',
    preview_tag: 'ফ্রন্টএন্ড প্রিভিউ মোড',
    preview_text:
      'ব্যাকএন্ড API সংযুক্ত নয় — GLA বিশ্ববিদ্যালয়ের নমুনা ডেটা ও লোকাল ব্রাউজার স্টোরেজ দিয়ে চলছে।',
    preview_reset: 'নমুনা ডেটা রিসেট করুন',
    search_kicker: 'GLA বিশ্ববিদ্যালয় ক্যাম্পাস বর্জ্য নির্দেশিকা',
    search_title: 'ফেলার আগে সঠিক ক্যাম্পাস বিন যাচাই করুন।',
    search_lead:
      'সরকারি GLA নিয়ম, কাছাকাছি বিনের অবস্থান এবং AI অনুমানের ক্ষেত্রে স্পষ্ট অনিশ্চয়তা সতর্কতা দেখতে যেকোনো আইটেম খুঁজুন।',
    search_input_label: 'বর্জ্য আইটেম খুঁজুন',
    search_placeholder:
      'যেমন: banana peel, plastic water bottle, old AA battery, বা greasy pizza box',
    search_btn: 'খুঁজুন',
    search_err_empty: 'অনুগ্রহ করে একটি বর্জ্য আইটেমের নাম লিখুন (যেমন: banana peel)।',
    search_loading: 'সরকারি GLA নিয়ম এবং বিনের অবস্থান যাচাই করা হচ্ছে...',
    search_result_for: 'অনুসন্ধানের ফলাফল:',
    quick_examples: 'দ্রুত উদাহরণ:',
    verified_title: 'সরকারি ক্যাম্পাস-যাচাইকৃত নিয়ম — উচ্চ নিশ্চয়তা',
    verified_desc:
      'GLA বিশ্ববিদ্যালয় হাউসকিপিং সার্ভিস দ্বারা পর্যালোচিত এবং অনুমোদিত।',
    ai_title: 'AI-সহায়তা অনুমান — অনিশ্চয়তা বিজ্ঞপ্তি',
    ai_confidence_prefix: 'নিশ্চয়তা:',
    conf_high: 'উচ্চ',
    conf_medium: 'মাঝারি',
    conf_low: 'কম',
    btn_suggest_verification: 'সরকারি যাচাইয়ের জন্য এই আইটেমটি প্রস্তাব করুন',
    label_instructions: 'ক্যাম্পাস-অনুমোদিত নিষ্পত্তি নির্দেশাবলী',
    label_matching_bins: 'সংশ্লিষ্ট ক্যাম্পাস বিন',
    btn_browse_all_bins: 'সব ক্যাম্পাস বিনের অবস্থান দেখুন',
    no_matching_bins_title: 'কোনো মিল থাকা স্টেশন তালিকাভুক্ত নয়',
    no_matching_bins_desc: 'বিনের অবস্থান ট্যাব দেখুন বা হাউসকিপিংয়ের সাথে যোগাযোগ করুন।',
    guide_kicker: 'সরকারি পৃথকীকরণ সূচি',
    guide_title: 'ক্যাম্পাস আইটেম গাইড',
    guide_filter_label: 'কীওয়ার্ড দিয়ে ফিল্টার করুন',
    guide_filter_placeholder: 'আইটেম বা নির্দেশাবলী ফিল্টার করুন...',
    guide_empty: 'আপনার ফিল্টারের সাথে কোনো সরকারি আইটেম মেলেনি।',
    guide_verified_meta: 'ক্যাম্পাস-যাচাইকৃত',
    guide_rule_prefix: 'নিয়ম',
    guide_notice_guest_title: 'শুধুমাত্র পাঠযোগ্য সরকারি ডিরেক্টরি (অতিথি মোড)',
    guide_notice_guest_copy:
      'অতিথি এবং বাসিন্দাদের জন্য সরকারি নিয়ম শুধুমাত্র পাঠযোগ্য। নতুন আইটেম প্রস্তাব করতে সাইন ইন করুন।',
    guide_notice_resident_title: 'শুধুমাত্র পাঠযোগ্য সরকারি ডিরেক্টরি (ক্যাম্পাস বাসিন্দা)',
    guide_notice_resident_copy:
      'রিসাইক্লিং পরিষ্কার রাখতে সরকারি নিয়মগুলো শুধুমাত্র স্বেচ্ছাসেবকদের দ্বারা হালনাগাদ করা হয়।',
    guide_notice_volunteer_title: 'স্বেচ্ছাসেবক মোড — পরিচালনা সক্রিয়',
    guide_notice_volunteer_copy:
      'নতুন সরকারি নিয়ম যোগ করতে "আইটেম প্রস্তাব করুন" পৃষ্ঠায় মুলতুবি অনুরোধগুলো অনুমোদন করুন।',
    bins_kicker: 'GLA বিশ্ববিদ্যালয় সুবিধাসমূহ',
    bins_title: 'ক্যাম্পাস বিনের অবস্থান',
    bins_lead:
      'সবুজ ভেজা-বর্জ্য, নীল শুকনো-বর্জ্য, বেগুনি ই-বর্জ্য বা লাল বিপজ্জনক বিন খুঁজে পেতে ফিল্টার করুন।',
    bins_empty: 'এই বিভাগের জন্য কোনো ক্যাম্পাস বিন স্টেশন পাওয়া যায়নি।',
    cat_all: 'সব',
    cat_wet: 'ভেজা বর্জ্য',
    cat_dry: 'শুকনো বর্জ্য',
    cat_ewaste: 'ই-বর্জ্য',
    cat_hazard: 'বিপজ্জনক বর্জ্য',
    cat_hazard_sanitary: 'বিপজ্জনক/স্যানিটারি বর্জ্য',
    bin_green: 'সবুজ বিন',
    bin_blue: 'নীল বিন',
    bin_purple: 'বেগুনি বক্স',
    bin_red: 'লাল বিন',
    stream_wet_desc: 'খাবারের উচ্ছিষ্ট, খোসা এবং পচনশীল জৈব বর্জ্য।',
    stream_dry_desc: 'পরিষ্কার প্লাস্টিক, কাগজ, কার্ডবোর্ড এবং ধাতব ক্যান।',
    stream_ewaste_desc: 'ব্যাটারি, চার্জার, কেবল, বাল্ব এবং ইলেকট্রনিক সামগ্রী।',
    stream_hazard_desc: 'মেয়াদোত্তীর্ণ ওষুধ, স্যানিটারি ও রাসায়নিক বর্জ্য।',
    suggest_kicker: 'কমিউনিটি যাচাই প্রক্রিয়া',
    suggest_title: 'আইটেম প্রস্তাব করুন',
    suggest_form_heading: 'সরকারি ক্যাম্পাস পর্যালোচনার অনুরোধ করুন',
    suggest_form_subcopy:
      'স্পষ্ট নিয়ম নেই এমন কোনো আইটেম পেয়েছেন? স্বেচ্ছাসেবকদের যাচাইয়ের জন্য এখানে জমা দিন।',
    suggest_guest_title: 'প্রস্তাব জমা দিতে সাইন ইন প্রয়োজন',
    suggest_guest_copy:
      'অতিথি মোডে আপনি বিনামূল্যে খুঁজতে এবং বিনের অবস্থান দেখতে পারেন। প্রস্তাব জমা দিতে আপনার ক্যাম্পাস আইডি দিয়ে সাইন ইন করুন।',
    btn_signin_to_submit: 'জমা দিতে সাইন ইন করুন',
    field_campus_id: 'ক্যাম্পাস আইডি',
    field_item_name: 'আইটেমের নাম',
    field_item_placeholder: 'যেমন: Greasy pizza box',
    field_notes: 'ক্যাম্পাসের স্থান ও প্রাসঙ্গিক নোট',
    field_notes_placeholder: 'ক্যাম্পাসের কোথায় পাওয়া গেছে এবং কেন বিভ্রান্তিকর?',
    field_password: 'পাসওয়ার্ড',
    field_full_name: 'পুরো নাম',
    field_role: 'ক্যাম্পাস ভূমিকা',
    btn_submit_suggestion: 'প্রস্তাব জমা দিন',
    suggestions_list_heading: 'জমা দেওয়া ক্যাম্পাস প্রস্তাবসমূহ',
    suggestions_role_guest:
      'অতিথি মোড (শুধুমাত্র পাঠযোগ্য)। প্রস্তাব জমা দিতে সাইন ইন করুন বা অনুমোদনের জন্য স্বেচ্ছাসেবক হিসেবে লগইন করুন।',
    suggestions_role_resident:
      'ক্যাম্পাস বাসিন্দা হিসেবে দেখছেন। শুধুমাত্র হাউসকিপিং স্বেচ্ছাসেবকরা মুলতুবি আইটেম অনুমোদন করতে পারেন।',
    suggestions_role_volunteer:
      'স্বেচ্ছাসেবক মোড সক্রিয়: আপনি মুলতুবি প্রস্তাবগুলো সরকারি গাইডে অনুমোদন করতে পারেন।',
    col_campus_id: 'ক্যাম্পাস আইডি',
    col_item_name: 'আইটেম',
    col_notes: 'নোট',
    col_status: 'অবস্থা',
    col_action: 'পদক্ষেপ',
    status_pending: 'মুলতুবি',
    status_approved: 'অনুমোদিত',
    btn_approve_add: 'অনুমোদন করুন ও গাইডে যোগ করুন',
    label_added_to_guide: 'গাইডে যোগ করা হয়েছে',
    suggestions_empty: 'এখনো কোনো ক্যাম্পাস প্রস্তাব জমা দেওয়া হয়নি।',
    auth_modal_kicker: 'GLA বিশ্ববিদ্যালয় প্রবেশাধিকার',
    auth_modal_title: 'সাইন ইন করুন বা অ্যাকাউন্ট তৈরি করুন',
    auth_tab_signin: 'সাইন ইন',
    auth_tab_register: 'অ্যাকাউন্ট তৈরি করুন',
    auth_demo_label: 'দ্রুত পরীক্ষার জন্য ডেমো অ্যাকাউন্ট:',
    auth_demo_resident: 'ডেমো বাসিন্দা পূরণ করুন (GLA2026)',
    auth_demo_volunteer: 'ডেমো স্বেচ্ছাসেবক পূরণ করুন (VOL001)',
    auth_btn_signin: 'সাইন ইন',
    auth_btn_create: 'অ্যাকাউন্ট তৈরি করুন',
    btn_cancel: 'বাতিল করুন',
    modal_approve_kicker: 'হাউসকিপিং স্বেচ্ছাসেবক পর্যালোচনা',
    modal_approve_title: 'অনুমোদন করুন ও সরকারি গাইডে যোগ করুন',
    modal_suggested_item: 'প্রস্তাবিত আইটেম',
    modal_submitted_by: 'জমাদানকারী',
    modal_resident_notes: 'বাসিন্দার নোট',
    modal_official_category: 'সরকারি বর্জ্য বিভাগ',
    modal_select_category: 'বিভাগ নির্বাচন করুন...',
    modal_disposal_instructions: 'ক্যাম্পাস-অনুমোদিত নিষ্পত্তি নির্দেশাবলী',
    modal_instructions_placeholder: 'কোন বিন ব্যবহার করতে হবে তা স্পষ্টভাবে লিখুন।',
    btn_publish_rule: 'সরকারি নিয়ম প্রকাশ করুন',
    footer_brand: 'GLA বিশ্ববিদ্যালয় · স্মার্ট বর্জ্য পৃথকীকরণ গাইড',
    footer_tagline: 'পরিচ্ছন্ন রিসাইক্লিংয়ের জন্য যাচাইকৃত নিয়ম ও স্বচ্ছ অনিশ্চয়তা বিজ্ঞপ্তি',
    err_campus_id_min: 'ক্যাম্পাস আইডি প্রয়োজন (৩-৩০ অক্ষর, যেমন GLA2026)।',
    err_name_len: 'পুরো নাম ২-৬০ অক্ষরের হতে হবে।',
    err_password_min: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।',
    err_item_name_min: 'অনুগ্রহ করে আইটেমের নাম লিখুন (কমপক্ষে ২ অক্ষর)।',
    err_notes_min: 'সংক্ষিপ্ত ক্যাম্পাস বিবরণ লিখুন (কমপক্ষে ৫ অক্ষর)।',
    err_select_category: 'একটি সরকারি বর্জ্য বিভাগ নির্বাচন করুন।',
    err_instructions_min: 'স্পষ্ট নিষ্পত্তি নির্দেশাবলী লিখুন (কমপক্ষে ৮ অক্ষর)।',
  },
};

const CATEGORY_META = {
  'Wet Waste': {
    className: 'category-tag--wet',
    i18nKey: 'cat_wet',
    binKey: 'bin_green',
    descKey: 'stream_wet_desc',
  },
  'Dry Waste': {
    className: 'category-tag--dry',
    i18nKey: 'cat_dry',
    binKey: 'bin_blue',
    descKey: 'stream_dry_desc',
  },
  'E-Waste': {
    className: 'category-tag--ewaste',
    i18nKey: 'cat_ewaste',
    binKey: 'bin_purple',
    descKey: 'stream_ewaste_desc',
  },
  'Hazardous Waste': {
    className: 'category-tag--hazard',
    i18nKey: 'cat_hazard',
    binKey: 'bin_red',
    descKey: 'stream_hazard_desc',
  },
  'Hazardous/Sanitary Waste': {
    className: 'category-tag--hazard',
    i18nKey: 'cat_hazard_sanitary',
    binKey: 'bin_red',
    descKey: 'stream_hazard_desc',
  },
};

/* ==========================================================================
   SAFE STORAGE WRAPPER (SANDBOXED IFRAME PROTECTION)
   ========================================================================== */

const memoryStorageFallback = {};

function safeStorageGet(key) {
  try {
    const storage = window.localStorage;
    if (storage && typeof storage.getItem === 'function') {
      const val = storage.getItem(key);
      if (val !== null) {
        return val;
      }
    }
  } catch {
    // Sandboxed iframes may throw SecurityError when accessing localStorage
  }
  return Object.prototype.hasOwnProperty.call(memoryStorageFallback, key)
    ? memoryStorageFallback[key]
    : null;
}

function safeStorageSet(key, value) {
  memoryStorageFallback[key] = value;
  try {
    const storage = window.localStorage;
    if (storage && typeof storage.setItem === 'function') {
      storage.setItem(key, value);
    }
  } catch {
    // Keep in-memory copy when localStorage is blocked
  }
}

function safeStorageRemove(key) {
  delete memoryStorageFallback[key];
  try {
    const storage = window.localStorage;
    if (storage && typeof storage.removeItem === 'function') {
      storage.removeItem(key);
    }
  } catch {
    // Ignore SecurityError
  }
}

/* ==========================================================================
   PREVIEW SEED DATA & PERSISTENCE
   ========================================================================== */

function createSeedData() {
  return {
    items: [
      {
        id: 1,
        name: 'banana peel',
        category: 'Wet Waste',
        instructions:
          'Dispose directly into the Green Wet-Waste / Compost bin. Do not wrap in plastic bags.',
        source: 'campus_verified',
      },
      {
        id: 2,
        name: 'plastic water bottle',
        category: 'Dry Waste',
        instructions:
          'Empty any leftover water, crush the bottle flat, leave the cap on, and place it in the Blue Dry-Waste bin.',
        source: 'campus_verified',
      },
      {
        id: 3,
        name: 'used AA battery',
        category: 'E-Waste',
        instructions:
          'Do not throw in hostel or cafeteria bins. Tape corroded ends if leaking and deposit at the Purple E-Waste drop-off box.',
        source: 'campus_verified',
      },
      {
        id: 4,
        name: 'expired medicine strip',
        category: 'Hazardous Waste',
        instructions:
          'Keep unused tablets sealed in the blister pack inside a closed paper pouch and place in the Red Hazardous Waste bin.',
        source: 'campus_verified',
      },
      {
        id: 5,
        name: 'clean cardboard shipping box',
        category: 'Dry Waste',
        instructions:
          'Flatten the box, remove packing tape where possible, and stack neatly inside or beside the Blue Dry-Waste bin.',
        source: 'campus_verified',
      },
      {
        id: 6,
        name: 'tea leaves and coffee grounds',
        category: 'Wet Waste',
        instructions:
          'Drain excess liquid first and empty organic grounds directly into the Green Wet-Waste / Compost bin.',
        source: 'campus_verified',
      },
      {
        id: 7,
        name: 'broken USB charging cable',
        category: 'E-Waste',
        instructions:
          'Coil the damaged cable and drop it into the Purple E-Waste collection box at the Central Library Tech Desk.',
        source: 'campus_verified',
      },
      {
        id: 8,
        name: 'used disposable face mask',
        category: 'Hazardous Waste',
        instructions:
          'Fold inward by the ear loops, wrap in tissue or paper, and dispose inside the covered Red Hazardous/Sanitary bin.',
        source: 'campus_verified',
      },
    ],
    bins: [
      {
        id: 1,
        label: 'Central Cafeteria Twin-Stream Station',
        location: 'Central Cafeteria — Ground Floor Exit',
        accepted_categories: ['Wet Waste', 'Dry Waste'],
      },
      {
        id: 2,
        label: 'Academic Block I Recycling Hub',
        location: 'Academic Block I — Main Atrium East Wing',
        accepted_categories: ['Dry Waste', 'Wet Waste'],
      },
      {
        id: 3,
        label: 'Hostel Block A Utility Point',
        location: 'Hostel Block A — Ground Floor Lobby',
        accepted_categories: ['Wet Waste', 'Dry Waste', 'Hazardous Waste'],
      },
      {
        id: 4,
        label: 'Central Library Tech Desk Drop-Off',
        location: 'Central Library — Circulation & Tech Desk',
        accepted_categories: ['E-Waste', 'Dry Waste'],
      },
      {
        id: 5,
        label: 'Campus Dispensary Safe-Drop Station',
        location: 'GLA Health Centre — Reception Corridor',
        accepted_categories: ['Hazardous Waste'],
      },
    ],
    suggestions: [
      {
        id: 101,
        user_id: 'GLA2025',
        item_name: 'paper coffee cup',
        notes:
          'Picked up at Central Cafeteria kiosk; unclear if inner plastic coating requires Dry or Wet bin.',
        status: 'pending',
      },
      {
        id: 102,
        user_id: 'GLA2024',
        item_name: 'thermocol packaging',
        notes: 'Found outside Academic Block I electronics lab after hardware delivery.',
        status: 'approved',
      },
    ],
    accounts: [
      {
        id: 1,
        campus_id: 'GLA2026',
        password: 'gla123',
        name: 'Aarav Sharma',
        role: 'resident',
      },
      {
        id: 2,
        campus_id: 'VOL001',
        password: 'vol123',
        name: 'Meera Devi',
        role: 'volunteer',
      },
    ],
    nextItemId: 9,
    nextSuggestionId: 103,
    nextAccountId: 3,
  };
}

let memoryPreviewStore = createSeedData();

function loadPreviewStore() {
  try {
    const raw = safeStorageGet(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      safeStorageSet(STORAGE_KEY, JSON.stringify(seed));
      memoryPreviewStore = seed;
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      Array.isArray(parsed.items) &&
      Array.isArray(parsed.bins) &&
      Array.isArray(parsed.suggestions)
    ) {
      if (!Array.isArray(parsed.accounts) || parsed.accounts.length === 0) {
        const seed = createSeedData();
        parsed.accounts = seed.accounts;
        parsed.nextAccountId = seed.nextAccountId;
      }
      memoryPreviewStore = parsed;
      return parsed;
    }
  } catch {
    // Fallback cleanly to in-memory seed
  }
  return memoryPreviewStore;
}

function savePreviewStore(store) {
  memoryPreviewStore = store;
  try {
    safeStorageSet(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore serialization errors
  }
}

function resetPreviewStore() {
  const fresh = createSeedData();
  savePreviewStore(fresh);
  return fresh;
}

/* ==========================================================================
   APPLICATION STATE
   ========================================================================== */

const state = {
  activeTab: 'search',
  theme: 'light', // 'light' | 'dark' | 'contrast'
  lang: 'en', // 'en' | 'hi' | 'ta' | 'bn'
  auth: {
    token: null,
    user: null, // { id, campus_id, name, role }
  },
  previewMode: false,
  items: [],
  bins: [],
  suggestions: [],
  guideCategory: 'All',
  guideSearchText: '',
  binCategory: 'All',
  lastSearchQuery: '',
  lastSearchResult: null,
  activeApprovalSuggestionId: null,
  activeAuthTab: 'login',
};

/* ==========================================================================
   TRANSLATION & FORMATTING HELPERS
   ========================================================================== */

function t(key) {
  const dict = I18N[state.lang] || I18N.en;
  return dict[key] !== undefined ? dict[key] : I18N.en[key] || key;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeCategory(category) {
  if (category === 'Hazardous/Sanitary Waste') {
    return 'Hazardous Waste';
  }
  return category || 'Dry Waste';
}

function categoriesMatch(binCategoryList, itemCategory) {
  const normalizedTarget = normalizeCategory(itemCategory);
  return (binCategoryList || []).some(
    (cat) => normalizeCategory(cat) === normalizedTarget
  );
}

function getCategoryMeta(category) {
  return (
    CATEGORY_META[category] ||
    CATEGORY_META[normalizeCategory(category)] ||
    CATEGORY_META['Dry Waste']
  );
}

function translateCategory(category) {
  const meta = getCategoryMeta(category);
  return t(meta.i18nKey);
}

function renderCategoryTag(category) {
  const meta = getCategoryMeta(category);
  const label = t(meta.i18nKey);
  const binName = t(meta.binKey);
  return `<span class="category-tag ${meta.className}">${escapeHtml(label)} · ${escapeHtml(binName)}</span>`;
}

function translateConfidence(confidence) {
  const lower = String(confidence || 'Medium').toLowerCase();
  if (lower === 'high') return t('conf_high');
  if (lower === 'low') return t('conf_low');
  return t('conf_medium');
}

function translateStatus(status) {
  return status === 'approved' ? t('status_approved') : t('status_pending');
}

function activatePreviewMode() {
  if (!state.previewMode) {
    state.previewMode = true;
    const banner = document.getElementById('preview-banner');
    if (banner) {
      banner.hidden = false;
    }
  }
}

/* ==========================================================================
   THEME & LANGUAGE SWITCHING
   ========================================================================== */

function applyTheme(themeName) {
  const allowed = new Set(['light', 'dark', 'contrast']);
  const next = allowed.has(themeName) ? themeName : 'light';
  state.theme = next;
  document.documentElement.setAttribute('data-theme', next);
  safeStorageSet(THEME_KEY, next);

  const selectEl = document.getElementById('theme-select');
  if (selectEl && selectEl.value !== next) {
    selectEl.value = next;
  }
}

function applyTranslations() {
  document.documentElement.lang = state.lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) {
      el.textContent = t(key);
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) {
      el.setAttribute('placeholder', t(key));
    }
  });

  updateAuthUI();
  renderItemGuide();
  renderBinLocations();
  renderSuggestionsTable();

  if (state.lastSearchResult && state.lastSearchQuery) {
    renderSearchResult(state.lastSearchResult, state.lastSearchQuery);
  } else {
    renderSearchZeroState();
  }
}

function applyLanguage(langCode) {
  const allowed = new Set(['en', 'hi', 'ta', 'bn']);
  const next = allowed.has(langCode) ? langCode : 'en';
  state.lang = next;
  safeStorageSet(LANG_KEY, next);

  const selectEl = document.getElementById('lang-select');
  if (selectEl && selectEl.value !== next) {
    selectEl.value = next;
  }

  applyTranslations();
}

/* ==========================================================================
   PREVIEW MODE SEARCH ENGINE (MULTILINGUAL + VISIBLE UNCERTAINTY)
   ========================================================================== */

function findMatchingOfficialItem(items, query) {
  const q = query.trim().toLowerCase();
  if (!q) return null;

  // Localized aliases for key seeded campus items (keeps "banana peel" matching Wet Waste in any language)
  const bananaAliases = ['banana peel', 'केला', 'केले का छिलका', 'வாழைப்பழ', 'কলার খোসা'];
  if (bananaAliases.some((alias) => q.includes(alias))) {
    const banana = items.find((item) => item.name.toLowerCase() === 'banana peel');
    if (banana) return banana;
  }

  // 1. Exact or substring match
  const direct = items.find((item) => {
    const name = item.name.toLowerCase();
    return name === q || name.includes(q) || q.includes(name);
  });
  if (direct) return direct;

  // 2. Token synonym match (e.g., "old AA battery" -> "used AA battery")
  const stopWords = new Set(['old', 'used', 'empty', 'broken', 'small', 'big', 'the', 'a', 'an']);
  const tokens = q
    .split(/\s+/)
    .map((tok) => tok.replace(/[^a-z0-9]/g, ''))
    .filter((tok) => tok.length >= 2 && !stopWords.has(tok));

  if (tokens.length === 0) return null;

  let bestMatch = null;
  let bestScore = 0;

  for (const item of items) {
    const nameLower = item.name.toLowerCase();
    let hits = 0;
    for (const token of tokens) {
      if (nameLower.includes(token)) {
        hits += 1;
      }
    }
    const coverage = hits / tokens.length;
    if (hits > 0 && coverage >= 0.6 && hits > bestScore) {
      bestScore = hits;
      bestMatch = item;
    }
  }

  return bestMatch;
}

function buildSimulatedAiEstimate(query, bins) {
  const q = query.trim();
  const lower = q.toLowerCase();

  let estimatedItem;

  if (lower.includes('pizza')) {
    estimatedItem = {
      id: null,
      name: q,
      category: 'Wet Waste',
      instructions:
        'Tear off clean, grease-free cardboard lid flaps for the Blue Dry-Waste bin, and place oil-soaked base cardboard into the Green Wet-Waste / Compost bin.',
      source: 'ai_assisted',
      confidence: 'Medium',
      uncertainty_reason:
        'Clean cardboard flaps belong in Dry Waste, whereas oil-soaked bottom cardboard must go into Wet/Compostable Waste.',
    };
  } else if (lower.includes('coffee cup') || lower.includes('paper cup')) {
    estimatedItem = {
      id: null,
      name: q,
      category: 'Dry Waste',
      instructions:
        'Empty all leftover beverage into a sink first. Place clean dry cups in Dry Waste unless lined with heavy waxy film or food residue.',
      source: 'ai_assisted',
      confidence: 'Low',
      uncertainty_reason:
        'Paper cups often contain an inner polyethylene moisture lining that local campus recyclers may reject depending on vendor material.',
    };
  } else if (lower.includes('foil') || lower.includes('wrapper') || lower.includes('chips')) {
    estimatedItem = {
      id: null,
      name: q,
      category: 'Dry Waste',
      instructions:
        'Shake out all crumbs and food residue before placing clean dry wrappers in the Blue Dry-Waste bin.',
      source: 'ai_assisted',
      confidence: 'Medium',
      uncertainty_reason:
        'Heavy food or sauce residue contaminates dry recycling bales; heavily soiled wrappers may require general disposal.',
    };
  } else if (
    lower.includes('syringe') ||
    lower.includes('chemical') ||
    lower.includes('glass') ||
    lower.includes('sanitizer') ||
    lower.includes('sanitary')
  ) {
    estimatedItem = {
      id: null,
      name: q,
      category: 'Hazardous/Sanitary Waste',
      instructions:
        'Wrap securely in thick paper or a sealed pouch and deposit in the Red Hazardous/Sanitary Waste bin rather than regular hostel bins.',
      source: 'ai_assisted',
      confidence: 'Low',
      uncertainty_reason:
        'Lab glassware, medical sharps, and chemical containers follow separate GLA campus safety rules and must be verified by housekeeping staff.',
    };
  } else if (
    lower.includes('cable') ||
    lower.includes('charger') ||
    lower.includes('earphone') ||
    lower.includes('laptop') ||
    lower.includes('battery') ||
    lower.includes('bulb')
  ) {
    estimatedItem = {
      id: null,
      name: q,
      category: 'E-Waste',
      instructions:
        'Keep electronic parts dry and drop them into the Purple E-Waste collection box at the Central Library Tech Desk.',
      source: 'ai_assisted',
      confidence: 'Medium',
      uncertainty_reason:
        'Certain batteries and compact fluorescent bulbs require specialized handling separate from standard small electronics.',
    };
  } else {
    estimatedItem = {
      id: null,
      name: q,
      category: 'Dry Waste',
      instructions:
        'If the item is clean, dry, and free of food or liquid residue, place it in the Blue Dry-Waste bin. Confirm with housekeeping if composite materials are present.',
      source: 'ai_fallback',
      confidence: 'Low',
      uncertainty_reason:
        'This item is not yet in the official GLA University directory. Mixed materials, moisture, or food contamination can change which campus bin applies.',
    };
  }

  const matchingBins = bins.filter((bin) =>
    categoriesMatch(bin.accepted_categories, estimatedItem.category)
  );

  return {
    found_in_db: false,
    item: estimatedItem,
    matching_bins: matchingBins,
  };
}

/* ==========================================================================
   DEFENSIVE SHARED BACKEND API CLIENT + PREVIEW FALLBACK
   ========================================================================== */

async function apiRequest(path, options = {}) {
  const headers = {
    'x-user-role': state.auth.user ? state.auth.user.role : 'guest',
    ...(options.headers || {}),
  };

  if (state.auth.token) {
    headers.Authorization = `Bearer ${state.auth.token}`;
  }

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('BACKEND_UNAVAILABLE');
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');

  // Verify BOTH JSON content-type AND response.ok before parsing JSON
  if (!isJson) {
    throw new Error('BACKEND_UNAVAILABLE');
  }

  if (response.ok !== true) {
    if (response.status === 404 || response.status >= 500) {
      throw new Error('BACKEND_UNAVAILABLE');
    }
    let errorBody = null;
    try {
      errorBody = await response.json();
    } catch {
      throw new Error('BACKEND_UNAVAILABLE');
    }
    const err = new Error(
      (errorBody && (errorBody.error || errorBody.message)) || 'Request failed.'
    );
    err.isApiValidationError = true;
    err.status = response.status;
    throw err;
  }

  try {
    return await response.json();
  } catch {
    throw new Error('BACKEND_UNAVAILABLE');
  }
}

/* ==========================================================================
   AUTH API HELPERS & PREVIEW FALLBACK
   ========================================================================== */

function persistAuthSession(token, user) {
  state.auth = { token, user };
  if (token && user) {
    safeStorageSet(AUTH_TOKEN_KEY, token);
    safeStorageSet(AUTH_USER_KEY, JSON.stringify(user));
  } else {
    safeStorageRemove(AUTH_TOKEN_KEY);
    safeStorageRemove(AUTH_USER_KEY);
  }
}

function loadStoredAuth() {
  try {
    const token = safeStorageGet(AUTH_TOKEN_KEY);
    const rawUser = safeStorageGet(AUTH_USER_KEY);
    if (token && rawUser) {
      const user = JSON.parse(rawUser);
      if (user && user.campus_id && user.role) {
        state.auth = { token, user };
        return;
      }
    }
  } catch {
    // Ignore corrupt stored session
  }
  state.auth = { token: null, user: null };
}

async function apiRegister({ campus_id, name, password, role }) {
  try {
    return await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ campus_id, name, password, role }),
    });
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();

    const store = loadPreviewStore();
    const normalizedId = campus_id.trim().toLowerCase();
    const exists = store.accounts.some(
      (acc) => acc.campus_id.toLowerCase() === normalizedId
    );
    if (exists) {
      const dupErr = new Error('An account with this Campus ID already exists.');
      dupErr.isApiValidationError = true;
      throw dupErr;
    }

    const newAccount = {
      id: store.nextAccountId++,
      campus_id: campus_id.trim(),
      password,
      name: name.trim(),
      role: role === 'volunteer' ? 'volunteer' : 'resident',
    };
    store.accounts.push(newAccount);
    savePreviewStore(store);

    const safeUser = {
      id: newAccount.id,
      campus_id: newAccount.campus_id,
      name: newAccount.name,
      role: newAccount.role,
    };
    return {
      token: `preview-token-${safeUser.campus_id}-${Date.now()}`,
      user: safeUser,
    };
  }
}

async function apiLogin({ campus_id, password }) {
  try {
    return await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ campus_id, password }),
    });
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();

    const store = loadPreviewStore();
    const normalizedId = campus_id.trim().toLowerCase();
    const account = store.accounts.find(
      (acc) =>
        acc.campus_id.toLowerCase() === normalizedId && acc.password === password
    );
    if (!account) {
      const authErr = new Error('Invalid Campus ID or password.');
      authErr.isApiValidationError = true;
      throw authErr;
    }

    const safeUser = {
      id: account.id,
      campus_id: account.campus_id,
      name: account.name,
      role: account.role,
    };
    return {
      token: `preview-token-${safeUser.campus_id}-${Date.now()}`,
      user: safeUser,
    };
  }
}

async function apiGetMe() {
  if (!state.auth.token) return null;
  try {
    return await apiRequest('/api/auth/me');
  } catch (err) {
    if (err.isApiValidationError && err.status === 401) {
      persistAuthSession(null, null);
      return null;
    }
    if (err.isApiValidationError) throw err;
    activatePreviewMode();

    const store = loadPreviewStore();
    if (state.auth.user) {
      const match = store.accounts.find(
        (acc) =>
          acc.campus_id.toLowerCase() === state.auth.user.campus_id.toLowerCase()
      );
      if (match) {
        return {
          user: {
            id: match.id,
            campus_id: match.campus_id,
            name: match.name,
            role: match.role,
          },
        };
      }
    }
    return state.auth.user ? { user: state.auth.user } : null;
  }
}

/* ==========================================================================
   DATA API HELPERS & PREVIEW FALLBACK
   ========================================================================== */

async function apiSearchWaste(query) {
  try {
    return await apiRequest(
      `/api/search?q=${encodeURIComponent(query)}&lang=${encodeURIComponent(state.lang)}`
    );
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();
    const store = loadPreviewStore();
    const match = findMatchingOfficialItem(store.items, query);
    if (match) {
      const matchingBins = store.bins.filter((bin) =>
        categoriesMatch(bin.accepted_categories, match.category)
      );
      return {
        found_in_db: true,
        item: {
          ...match,
          confidence: 'High',
          uncertainty_reason: '',
        },
        matching_bins: matchingBins,
      };
    }
    return buildSimulatedAiEstimate(query, store.bins);
  }
}

async function apiGetItems() {
  try {
    return await apiRequest('/api/items');
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();
    return loadPreviewStore().items;
  }
}

async function apiGetBins() {
  try {
    return await apiRequest('/api/bins');
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();
    return loadPreviewStore().bins;
  }
}

async function apiGetSuggestions() {
  try {
    return await apiRequest('/api/suggestions');
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();
    return loadPreviewStore().suggestions;
  }
}

async function apiSubmitSuggestion(payload) {
  try {
    return await apiRequest('/api/suggestions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();
    const store = loadPreviewStore();
    const newSuggestion = {
      id: store.nextSuggestionId++,
      user_id: payload.user_id,
      item_name: payload.item_name,
      notes: payload.notes,
      status: 'pending',
    };
    store.suggestions = [newSuggestion, ...store.suggestions];
    savePreviewStore(store);
    return newSuggestion;
  }
}

async function apiApproveSuggestion(suggestionId, payload) {
  try {
    return await apiRequest(
      `/api/suggestions/${encodeURIComponent(suggestionId)}/approve`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  } catch (err) {
    if (err.isApiValidationError) throw err;
    activatePreviewMode();

    const user = state.auth.user;
    if (!user || user.role !== 'volunteer') {
      const permErr = new Error(
        'Housekeeping Volunteer sign-in is required to approve items.'
      );
      permErr.isApiValidationError = true;
      throw permErr;
    }

    const store = loadPreviewStore();
    const target = store.suggestions.find(
      (s) => String(s.id) === String(suggestionId)
    );
    if (!target) {
      throw new Error('Suggestion record could not be found.');
    }

    target.status = 'approved';

    const existingIndex = store.items.findIndex(
      (item) => item.name.toLowerCase() === target.item_name.toLowerCase()
    );

    const officialItem = {
      id: existingIndex >= 0 ? store.items[existingIndex].id : store.nextItemId++,
      name: target.item_name,
      category: payload.category,
      instructions: payload.instructions,
      source: 'campus_verified',
    };

    if (existingIndex >= 0) {
      store.items[existingIndex] = officialItem;
    } else {
      store.items = [officialItem, ...store.items];
    }

    savePreviewStore(store);
    return { suggestion: target, item: officialItem };
  }
}

/* ==========================================================================
   VIEW RENDERING
   ========================================================================== */

function renderSearchZeroState() {
  const container = document.getElementById('search-results');
  if (!container) return;

  const streamKeys = ['Wet Waste', 'Dry Waste', 'E-Waste', 'Hazardous Waste'];
  const cardsHtml = streamKeys
    .map((key) => {
      const meta = getCategoryMeta(key);
      return `
        <article class="overview-card">
          <div>${renderCategoryTag(key)}</div>
          <h2 class="overview-card-title">${escapeHtml(translateCategory(key))}</h2>
          <p class="overview-card-copy">${escapeHtml(t(meta.descKey))}</p>
          <div class="overview-card-meta">${escapeHtml(t(meta.binKey))}</div>
        </article>
      `;
    })
    .join('');

  container.innerHTML = `<div class="overview-grid">${cardsHtml}</div>`;
}

function renderSearchLoading() {
  const container = document.getElementById('search-results');
  if (!container) return;
  container.innerHTML = `
    <div class="result-card">
      <p class="card-subcopy" style="margin: 0;">${escapeHtml(t('search_loading'))}</p>
    </div>
  `;
}

function renderSearchResult(data, query) {
  const container = document.getElementById('search-results');
  if (!container || !data || !data.item) return;

  const item = data.item;
  const matchingBins = Array.isArray(data.matching_bins) ? data.matching_bins : [];
  const isVerified = item.source === 'campus_verified';

  const sourcePanelHtml = isVerified
    ? `
      <div class="source-panel-verified" role="status">
        <div>
          <p class="source-panel-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            ${escapeHtml(t('verified_title'))}
          </p>
          <p class="source-panel-desc">${escapeHtml(t('verified_desc'))}</p>
        </div>
      </div>
    `
    : `
      <div class="uncertainty-card" role="region" aria-label="${escapeHtml(t('ai_title'))}">
        <div class="uncertainty-header">
          <h3 class="uncertainty-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            </svg>
            ${escapeHtml(t('ai_title'))}
          </h3>
          <span class="confidence-label">${escapeHtml(t('ai_confidence_prefix'))} ${escapeHtml(
      translateConfidence(item.confidence)
    )}</span>
        </div>
        <p class="uncertainty-reason">
          ${escapeHtml(
            item.uncertainty_reason ||
              'Material composition or food residue could change which campus bin applies.'
          )}
        </p>
        <div class="uncertainty-actions">
          <button
            type="button"
            class="btn-amber"
            id="suggest-from-search-btn"
          >
            ${escapeHtml(t('btn_suggest_verification'))}
          </button>
        </div>
      </div>
    `;

  const binsHtml =
    matchingBins.length > 0
      ? matchingBins
          .map(
            (bin) => `
            <div class="bin-match-row">
              <span class="bin-match-label">${escapeHtml(bin.label)}</span>
              <span class="bin-match-location">${escapeHtml(bin.location)}</span>
            </div>
          `
          )
          .join('')
      : `
        <div class="bin-match-row">
          <span class="bin-match-label">${escapeHtml(t('no_matching_bins_title'))}</span>
          <span class="bin-match-location">${escapeHtml(t('no_matching_bins_desc'))}</span>
        </div>
      `;

  container.innerHTML = `
    <article class="result-card">
      <div class="result-header">
        <div>
          <p class="result-query-note">${escapeHtml(t('search_result_for'))} "${escapeHtml(query)}"</p>
          <h2 class="result-item-name">${escapeHtml(item.name)}</h2>
        </div>
        <div>${renderCategoryTag(item.category)}</div>
      </div>

      ${sourcePanelHtml}

      <div class="result-columns">
        <div>
          <h3 class="block-label">${escapeHtml(t('label_instructions'))}</h3>
          <div class="instructions-box">
            ${escapeHtml(item.instructions)}
          </div>
        </div>

        <div>
          <h3 class="block-label">${escapeHtml(t('label_matching_bins'))} (${matchingBins.length})</h3>
          <div class="matching-bins-list">
            ${binsHtml}
          </div>
          <button type="button" class="inline-text-link" id="view-all-bins-link">
            ${escapeHtml(t('btn_browse_all_bins'))}
          </button>
        </div>
      </div>
    </article>
  `;

  const suggestBtn = document.getElementById('suggest-from-search-btn');
  if (suggestBtn) {
    suggestBtn.addEventListener('click', () => {
      prefillSuggestionFromSearch(item);
    });
  }

  const binsLink = document.getElementById('view-all-bins-link');
  if (binsLink) {
    binsLink.addEventListener('click', () => {
      state.binCategory = normalizeCategory(item.category);
      syncFilterButtons('data-bin-category', state.binCategory);
      switchTab('bins');
    });
  }
}

function renderItemGuide() {
  const listEl = document.getElementById('guide-list');
  const countEl = document.getElementById('guide-count');
  if (!listEl || !countEl) return;

  const query = state.guideSearchText.trim().toLowerCase();
  const filtered = state.items.filter((item) => {
    const catMatch =
      state.guideCategory === 'All' ||
      normalizeCategory(item.category) === state.guideCategory;
    const textMatch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.instructions.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return catMatch && textMatch;
  });

  countEl.textContent = `${filtered.length} / ${state.items.length}`;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('guide_empty'))}</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (item) => `
      <article class="guide-card">
        <div class="card-top-row">
          <h2 class="card-item-title">${escapeHtml(item.name)}</h2>
          ${renderCategoryTag(item.category)}
        </div>
        <p class="card-instructions">${escapeHtml(item.instructions)}</p>
        <div class="card-meta-line">
          <span class="meta-verified-text">${escapeHtml(t('guide_verified_meta'))}</span>
          <span aria-hidden="true">·</span>
          <span class="mono-text">${escapeHtml(t('guide_rule_prefix'))} #${escapeHtml(item.id)}</span>
        </div>
      </article>
    `
    )
    .join('');
}

function renderBinLocations() {
  const listEl = document.getElementById('bins-list');
  const countEl = document.getElementById('bins-count');
  if (!listEl || !countEl) return;

  const filtered = state.bins.filter((bin) => {
    if (state.binCategory === 'All') return true;
    return categoriesMatch(bin.accepted_categories, state.binCategory);
  });

  countEl.textContent = `${filtered.length} / ${state.bins.length}`;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('bins_empty'))}</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map((bin) => {
      const categoryTags = (bin.accepted_categories || [])
        .map((cat) => renderCategoryTag(cat))
        .join('');
      return `
        <article class="bin-card">
          <div class="card-top-row">
            <h2 class="card-item-title">${escapeHtml(bin.label)}</h2>
            <span class="mono-text" style="font-size: 0.75rem; color: var(--text-muted);">BIN-${escapeHtml(bin.id)}</span>
          </div>
          <p class="bin-location-text">${escapeHtml(bin.location)}</p>
          <div class="bin-categories-row" aria-label="Accepted waste categories">
            ${categoryTags}
          </div>
        </article>
      `;
    })
    .join('');
}

function renderSuggestionsTable() {
  const tbody = document.getElementById('suggestions-tbody');
  const emptyEl = document.getElementById('suggestions-empty');
  const countEl = document.getElementById('suggest-count');
  const actionColHeader = document.getElementById('suggestions-action-col');
  const roleSummary = document.getElementById('suggestions-role-summary');

  if (!tbody || !emptyEl || !countEl || !actionColHeader || !roleSummary) return;

  const user = state.auth.user;
  const isVolunteer = Boolean(user && user.role === 'volunteer');
  actionColHeader.hidden = !isVolunteer;

  if (!user) {
    roleSummary.textContent = t('suggestions_role_guest');
  } else if (isVolunteer) {
    roleSummary.textContent = t('suggestions_role_volunteer');
  } else {
    roleSummary.textContent = t('suggestions_role_resident');
  }

  const pendingCount = state.suggestions.filter((s) => s.status === 'pending').length;
  countEl.textContent = `${state.suggestions.length} (${pendingCount} ${t('status_pending')})`;

  if (state.suggestions.length === 0) {
    tbody.innerHTML = '';
    emptyEl.hidden = false;
    return;
  }

  emptyEl.hidden = true;
  tbody.innerHTML = state.suggestions
    .map((s) => {
      const isPending = s.status === 'pending';
      const statusClass = isPending ? 'status-tag--pending' : 'status-tag--approved';

      const actionCell = isVolunteer
        ? `
          <td>
            ${
              isPending
                ? `<button type="button" class="btn-table-action" data-approve-id="${escapeHtml(s.id)}">${escapeHtml(
                    t('btn_approve_add')
                  )}</button>`
                : `<span style="font-size: 0.8125rem; color: var(--text-muted);">${escapeHtml(
                    t('label_added_to_guide')
                  )}</span>`
            }
          </td>
        `
        : '';

      return `
        <tr>
          <td class="mono-text">${escapeHtml(s.user_id)}</td>
          <td><strong>${escapeHtml(s.item_name)}</strong></td>
          <td>${escapeHtml(s.notes)}</td>
          <td>
            <span class="status-tag ${statusClass}">${escapeHtml(translateStatus(s.status))}</span>
          </td>
          ${actionCell}
        </tr>
      `;
    })
    .join('');

  if (isVolunteer) {
    tbody.querySelectorAll('[data-approve-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-approve-id');
        openApprovalModal(id);
      });
    });
  }
}

/* ==========================================================================
   AUTH UI & PERMISSION ENFORCEMENT
   ========================================================================== */

function updateAuthUI() {
  const user = state.auth.user;
  const isLoggedIn = Boolean(user && state.auth.token);
  const isVolunteer = Boolean(user && user.role === 'volunteer');

  const guestGroup = document.getElementById('auth-guest-group');
  const userGroup = document.getElementById('auth-user-group');
  const userNameEl = document.getElementById('auth-user-name');
  const userIdEl = document.getElementById('auth-user-id');
  const roleBadgeEl = document.getElementById('auth-user-role-badge');

  if (guestGroup && userGroup) {
    guestGroup.hidden = isLoggedIn;
    userGroup.hidden = !isLoggedIn;
  }

  if (isLoggedIn && user) {
    if (userNameEl) userNameEl.textContent = user.name;
    if (userIdEl) userIdEl.textContent = user.campus_id;
    if (roleBadgeEl) {
      roleBadgeEl.textContent = isVolunteer ? t('role_volunteer') : t('role_resident');
      roleBadgeEl.className = `auth-badge ${
        isVolunteer ? 'auth-badge--volunteer' : 'auth-badge--resident'
      }`;
    }
  }

  // Update Item Guide permission notice
  const notice = document.getElementById('guide-permission-notice');
  const title = document.getElementById('guide-permission-title');
  const copy = document.getElementById('guide-permission-copy');
  if (notice && title && copy) {
    notice.classList.toggle('is-volunteer', isVolunteer);
    if (!isLoggedIn) {
      title.textContent = t('guide_notice_guest_title');
      copy.textContent = t('guide_notice_guest_copy');
    } else if (isVolunteer) {
      title.textContent = t('guide_notice_volunteer_title');
      copy.textContent = t('guide_notice_volunteer_copy');
    } else {
      title.textContent = t('guide_notice_resident_title');
      copy.textContent = t('guide_notice_resident_copy');
    }
  }

  // Update Suggest an Item permissions (auto-fill readonly campus_id or show guest prompt)
  const guestPrompt = document.getElementById('suggest-guest-prompt');
  const userIdInput = document.getElementById('suggest-user-id');
  const itemInput = document.getElementById('suggest-item-name');
  const notesInput = document.getElementById('suggest-notes');
  const submitBtn = document.getElementById('suggest-submit-btn');

  if (guestPrompt) {
    guestPrompt.hidden = isLoggedIn;
  }

  if (userIdInput) {
    if (isLoggedIn && user) {
      userIdInput.value = user.campus_id;
      userIdInput.readOnly = true;
    } else {
      userIdInput.value = '';
      userIdInput.readOnly = false;
    }
  }

  if (itemInput) itemInput.disabled = !isLoggedIn;
  if (notesInput) notesInput.disabled = !isLoggedIn;
  if (submitBtn) submitBtn.disabled = !isLoggedIn;

  renderSuggestionsTable();
}

/* ==========================================================================
   AUTH MODAL WORKFLOW
   ========================================================================== */

function clearAuthErrors() {
  const pairs = [
    ['login-campus-id', 'error-login-campus-id'],
    ['login-password', 'error-login-password'],
    ['reg-campus-id', 'error-reg-campus-id'],
    ['reg-name', 'error-reg-name'],
    ['reg-password', 'error-reg-password'],
    ['reg-role', 'error-reg-role'],
  ];
  for (const [inputId, errId] of pairs) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errId);
    if (input) input.classList.remove('is-invalid');
    if (err) err.hidden = true;
  }
  const loginErr = document.getElementById('auth-login-error');
  const regErr = document.getElementById('auth-register-error');
  if (loginErr) loginErr.hidden = true;
  if (regErr) regErr.hidden = true;
}

function switchAuthModalTab(tab) {
  const next = tab === 'register' ? 'register' : 'login';
  state.activeAuthTab = next;
  clearAuthErrors();

  const loginTab = document.getElementById('auth-tab-login');
  const regTab = document.getElementById('auth-tab-register');
  const loginForm = document.getElementById('auth-login-form');
  const regForm = document.getElementById('auth-register-form');

  if (loginTab && regTab) {
    loginTab.classList.toggle('is-active', next === 'login');
    loginTab.setAttribute('aria-selected', next === 'login' ? 'true' : 'false');
    regTab.classList.toggle('is-active', next === 'register');
    regTab.setAttribute('aria-selected', next === 'register' ? 'true' : 'false');
  }

  if (loginForm) loginForm.hidden = next !== 'login';
  if (regForm) regForm.hidden = next !== 'register';

  const focusTarget =
    next === 'login'
      ? document.getElementById('login-campus-id')
      : document.getElementById('reg-campus-id');
  if (focusTarget) focusTarget.focus();
}

function openAuthModal(defaultTab = 'login') {
  const backdrop = document.getElementById('auth-modal-backdrop');
  if (backdrop) {
    backdrop.hidden = false;
  }
  switchAuthModalTab(defaultTab);
}

function closeAuthModal() {
  const backdrop = document.getElementById('auth-modal-backdrop');
  if (backdrop) {
    backdrop.hidden = true;
  }
  clearAuthErrors();
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  clearAuthErrors();

  const campusInput = document.getElementById('login-campus-id');
  const passInput = document.getElementById('login-password');
  const submitBtn = document.getElementById('auth-login-submit-btn');
  const generalErr = document.getElementById('auth-login-error');

  const campus_id = (campusInput?.value || '').trim();
  const password = passInput?.value || '';

  let hasError = false;
  if (campus_id.length < 3 || campus_id.length > 30) {
    setFieldError('login-campus-id', 'error-login-campus-id', t('err_campus_id_min'));
    hasError = true;
  }
  if (password.length < 6) {
    setFieldError('login-password', 'error-login-password', t('err_password_min'));
    hasError = true;
  }
  if (hasError) return;

  if (submitBtn) submitBtn.disabled = true;

  try {
    const result = await apiLogin({ campus_id, password });
    persistAuthSession(result.token, result.user);
    closeAuthModal();
    updateAuthUI();
    await refreshSuggestionsData();
  } catch (err) {
    if (generalErr) {
      generalErr.textContent = err.message || 'Sign in failed.';
      generalErr.hidden = false;
    }
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

async function handleRegisterSubmit(event) {
  event.preventDefault();
  clearAuthErrors();

  const campusInput = document.getElementById('reg-campus-id');
  const nameInput = document.getElementById('reg-name');
  const passInput = document.getElementById('reg-password');
  const roleSelect = document.getElementById('reg-role');
  const submitBtn = document.getElementById('auth-reg-submit-btn');
  const generalErr = document.getElementById('auth-register-error');

  const campus_id = (campusInput?.value || '').trim();
  const name = (nameInput?.value || '').trim();
  const password = passInput?.value || '';
  const role = roleSelect?.value === 'volunteer' ? 'volunteer' : 'resident';

  let hasError = false;
  if (campus_id.length < 3 || campus_id.length > 30) {
    setFieldError('reg-campus-id', 'error-reg-campus-id', t('err_campus_id_min'));
    hasError = true;
  }
  if (name.length < 2 || name.length > 60) {
    setFieldError('reg-name', 'error-reg-name', t('err_name_len'));
    hasError = true;
  }
  if (password.length < 6) {
    setFieldError('reg-password', 'error-reg-password', t('err_password_min'));
    hasError = true;
  }
  if (hasError) return;

  if (submitBtn) submitBtn.disabled = true;

  try {
    const result = await apiRegister({ campus_id, name, password, role });
    persistAuthSession(result.token, result.user);
    closeAuthModal();
    updateAuthUI();
    await refreshSuggestionsData();
  } catch (err) {
    if (generalErr) {
      generalErr.textContent = err.message || 'Account creation failed.';
      generalErr.hidden = false;
    }
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function handleLogout() {
  persistAuthSession(null, null);
  closeApprovalModal();
  updateAuthUI();
}

/* ==========================================================================
   NAVIGATION & PREFILL HELPERS
   ========================================================================== */

function syncFilterButtons(attrName, activeValue) {
  document.querySelectorAll(`[${attrName}]`).forEach((btn) => {
    const val = btn.getAttribute(attrName);
    btn.classList.toggle('is-active', val === activeValue);
  });
}

function switchTab(tabName) {
  const validTabs = new Set(['search', 'guide', 'bins', 'suggest']);
  const targetTab = validTabs.has(tabName) ? tabName : 'search';
  state.activeTab = targetTab;

  document.querySelectorAll('.nav-link').forEach((btn) => {
    const isMatch = btn.getAttribute('data-tab') === targetTab;
    btn.classList.toggle('is-active', isMatch);
    if (isMatch) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  document.querySelectorAll('.view-section').forEach((section) => {
    const isTarget = section.id === `view-${targetTab}`;
    section.hidden = !isTarget;
    section.classList.toggle('is-active', isTarget);
  });

  if (targetTab === 'guide') {
    refreshGuideData();
  } else if (targetTab === 'bins') {
    refreshBinsData();
  } else if (targetTab === 'suggest') {
    refreshSuggestionsData();
  }
}

function prefillSuggestionFromSearch(item) {
  switchTab('suggest');

  const itemInput = document.getElementById('suggest-item-name');
  const notesInput = document.getElementById('suggest-notes');
  const userIdInput = document.getElementById('suggest-user-id');
  const feedback = document.getElementById('suggest-feedback');

  clearSuggestErrors();
  if (feedback) {
    feedback.hidden = true;
  }

  if (itemInput) {
    itemInput.value = item.name || '';
  }
  if (notesInput) {
    const reason = item.uncertainty_reason ? ` (${item.uncertainty_reason})` : '';
    notesInput.value = `Flagged from search as ${item.confidence || 'uncertain'} AI estimate${reason}`;
  }

  if (!state.auth.user) {
    openAuthModal('login');
  } else if (userIdInput) {
    userIdInput.value = state.auth.user.campus_id;
    if (itemInput) itemInput.focus();
  }
}

/* ==========================================================================
   SEARCH FORM & SAMPLE CHIPS HANDLERS
   ========================================================================== */

async function executeSearch(rawQuery) {
  const input = document.getElementById('search-input');
  const errorEl = document.getElementById('search-error');
  const trimmed = (rawQuery || '').trim();

  if (!trimmed) {
    if (input) {
      input.classList.add('is-invalid');
      input.focus();
    }
    if (errorEl) {
      errorEl.textContent = t('search_err_empty');
      errorEl.hidden = false;
    }
    return;
  }

  if (input) input.classList.remove('is-invalid');
  if (errorEl) errorEl.hidden = true;

  state.lastSearchQuery = trimmed;
  renderSearchLoading();

  try {
    const result = await apiSearchWaste(trimmed);
    state.lastSearchResult = result;
    renderSearchResult(result, trimmed);
  } catch (err) {
    if (errorEl) {
      errorEl.textContent = err.message || 'Unable to complete waste lookup right now.';
      errorEl.hidden = false;
    }
    renderSearchZeroState();
  }
}

/* ==========================================================================
   SUGGESTION FORM VALIDATION & SUBMISSION
   ========================================================================== */

function clearSuggestErrors() {
  const fields = [
    ['suggest-user-id', 'error-user-id'],
    ['suggest-item-name', 'error-item-name'],
    ['suggest-notes', 'error-notes'],
  ];
  for (const [inputId, errorId] of fields) {
    const inputEl = document.getElementById(inputId);
    const errEl = document.getElementById(errorId);
    if (inputEl) inputEl.classList.remove('is-invalid');
    if (errEl) errEl.hidden = true;
  }
}

function setFieldError(inputId, errorId, message) {
  const inputEl = document.getElementById(inputId);
  const errEl = document.getElementById(errorId);
  if (inputEl) inputEl.classList.add('is-invalid');
  if (errEl) {
    errEl.textContent = message;
    errEl.hidden = false;
  }
}

async function handleSuggestSubmit(event) {
  event.preventDefault();
  clearSuggestErrors();

  if (!state.auth.user || !state.auth.token) {
    openAuthModal('login');
    return;
  }

  const userIdInput = document.getElementById('suggest-user-id');
  const itemNameInput = document.getElementById('suggest-item-name');
  const notesInput = document.getElementById('suggest-notes');
  const submitBtn = document.getElementById('suggest-submit-btn');
  const feedback = document.getElementById('suggest-feedback');

  const user_id = state.auth.user.campus_id;
  if (userIdInput) userIdInput.value = user_id;

  const item_name = (itemNameInput?.value || '').trim();
  const notes = (notesInput?.value || '').trim();

  if (feedback) {
    feedback.hidden = true;
    feedback.className = 'form-feedback';
  }

  let hasError = false;
  let firstInvalid = null;

  if (user_id.length < 3) {
    setFieldError('suggest-user-id', 'error-user-id', t('err_campus_id_min'));
    hasError = true;
    firstInvalid = firstInvalid || userIdInput;
  }

  if (item_name.length < 2) {
    setFieldError('suggest-item-name', 'error-item-name', t('err_item_name_min'));
    hasError = true;
    firstInvalid = firstInvalid || itemNameInput;
  }

  if (notes.length < 5) {
    setFieldError('suggest-notes', 'error-notes', t('err_notes_min'));
    hasError = true;
    firstInvalid = firstInvalid || notesInput;
  }

  if (hasError) {
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  try {
    await apiSubmitSuggestion({ user_id, item_name, notes });
    state.suggestions = await apiGetSuggestions();
    renderSuggestionsTable();

    if (itemNameInput) itemNameInput.value = '';
    if (notesInput) notesInput.value = '';

    if (feedback) {
      feedback.textContent = `Submitted "${item_name}" (${user_id}) for Housekeeping Volunteer review.`;
      feedback.className = 'form-feedback is-success';
      feedback.hidden = false;
    }
  } catch (err) {
    if (feedback) {
      feedback.textContent = err.message || 'Could not submit suggestion.';
      feedback.className = 'form-feedback is-error';
      feedback.hidden = false;
    }
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

/* ==========================================================================
   VOLUNTEER APPROVAL MODAL WORKFLOW
   ========================================================================== */

function clearApprovalErrors() {
  const cat = document.getElementById('approve-category');
  const inst = document.getElementById('approve-instructions');
  const errCat = document.getElementById('error-approve-category');
  const errInst = document.getElementById('error-approve-instructions');
  const errGen = document.getElementById('error-approve-general');

  if (cat) cat.classList.remove('is-invalid');
  if (inst) inst.classList.remove('is-invalid');
  if (errCat) errCat.hidden = true;
  if (errInst) errInst.hidden = true;
  if (errGen) errGen.hidden = true;
}

function openApprovalModal(suggestionId) {
  if (!state.auth.user || state.auth.user.role !== 'volunteer') return;

  const suggestion = state.suggestions.find(
    (s) => String(s.id) === String(suggestionId)
  );
  if (!suggestion) return;

  state.activeApprovalSuggestionId = suggestion.id;
  clearApprovalErrors();

  const backdrop = document.getElementById('approval-modal-backdrop');
  const itemNameEl = document.getElementById('modal-item-name');
  const userIdEl = document.getElementById('modal-user-id');
  const notesEl = document.getElementById('modal-notes');
  const catSelect = document.getElementById('approve-category');
  const instTextarea = document.getElementById('approve-instructions');

  if (itemNameEl) itemNameEl.textContent = suggestion.item_name;
  if (userIdEl) userIdEl.textContent = suggestion.user_id;
  if (notesEl) notesEl.textContent = suggestion.notes;
  if (catSelect) catSelect.value = '';
  if (instTextarea) instTextarea.value = '';

  if (backdrop) {
    backdrop.hidden = false;
  }
  if (catSelect) {
    catSelect.focus();
  }
}

function closeApprovalModal() {
  const backdrop = document.getElementById('approval-modal-backdrop');
  if (backdrop) {
    backdrop.hidden = true;
  }
  state.activeApprovalSuggestionId = null;
}

async function handleApprovalSubmit(event) {
  event.preventDefault();
  clearApprovalErrors();

  const catSelect = document.getElementById('approve-category');
  const instTextarea = document.getElementById('approve-instructions');
  const confirmBtn = document.getElementById('modal-confirm-btn');
  const errGen = document.getElementById('error-approve-general');

  const category = (catSelect?.value || '').trim();
  const instructions = (instTextarea?.value || '').trim();

  let hasError = false;
  if (!category) {
    setFieldError('approve-category', 'error-approve-category', t('err_select_category'));
    hasError = true;
  }
  if (instructions.length < 8) {
    setFieldError(
      'approve-instructions',
      'error-approve-instructions',
      t('err_instructions_min')
    );
    hasError = true;
  }
  if (hasError) return;

  if (confirmBtn) confirmBtn.disabled = true;

  try {
    const suggestionId = state.activeApprovalSuggestionId;
    await apiApproveSuggestion(suggestionId, { category, instructions });

    const [updatedSuggestions, updatedItems] = await Promise.all([
      apiGetSuggestions(),
      apiGetItems(),
    ]);
    state.suggestions = updatedSuggestions;
    state.items = updatedItems;

    closeApprovalModal();
    renderSuggestionsTable();
    renderItemGuide();

    const feedback = document.getElementById('suggest-feedback');
    if (feedback) {
      feedback.textContent = `Approved and added to the official Campus Item Guide under ${translateCategory(
        category
      )}.`;
      feedback.className = 'form-feedback is-success';
      feedback.hidden = false;
    }
  } catch (err) {
    if (errGen) {
      errGen.textContent = err.message || 'Unable to approve suggestion.';
      errGen.hidden = false;
    }
  } finally {
    if (confirmBtn) confirmBtn.disabled = false;
  }
}

/* ==========================================================================
   DATA LOADING & INITIALIZATION
   ========================================================================== */

async function refreshGuideData() {
  try {
    state.items = await apiGetItems();
    renderItemGuide();
  } catch {
    // Keep current items on unexpected failure
  }
}

async function refreshBinsData() {
  try {
    state.bins = await apiGetBins();
    renderBinLocations();
  } catch {
    // Keep current bins on unexpected failure
  }
}

async function refreshSuggestionsData() {
  try {
    state.suggestions = await apiGetSuggestions();
    renderSuggestionsTable();
  } catch {
    // Keep current suggestions on unexpected failure
  }
}

async function loadInitialData() {
  try {
    const [meResult, items, bins, suggestions] = await Promise.all([
      apiGetMe(),
      apiGetItems(),
      apiGetBins(),
      apiGetSuggestions(),
    ]);
    if (meResult && meResult.user) {
      persistAuthSession(state.auth.token, meResult.user);
    }
    state.items = items;
    state.bins = bins;
    state.suggestions = suggestions;

    updateAuthUI();
    renderItemGuide();
    renderBinLocations();
    renderSuggestionsTable();
  } catch {
    activatePreviewMode();
  }
}

function wireEventListeners() {
  // Top bar tab navigation
  document.querySelectorAll('.nav-link[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  const brandLink = document.querySelector('[data-nav-home]');
  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('search');
    });
  }

  // Theme selector
  const themeSelect = document.getElementById('theme-select');
  if (themeSelect) {
    themeSelect.addEventListener('change', (e) => {
      applyTheme(e.target.value);
    });
  }

  // Language selector
  const langSelect = document.getElementById('lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      applyLanguage(e.target.value);
    });
  }

  // Auth header controls & modal triggers
  const openAuthBtn = document.getElementById('open-auth-btn');
  const suggestOpenAuthBtn = document.getElementById('suggest-open-auth-btn');
  const logoutBtn = document.getElementById('logout-btn');
  if (openAuthBtn) openAuthBtn.addEventListener('click', () => openAuthModal('login'));
  if (suggestOpenAuthBtn) {
    suggestOpenAuthBtn.addEventListener('click', () => openAuthModal('login'));
  }
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

  // Auth modal tabs, close, demo fills, and form submits
  const authModalBackdrop = document.getElementById('auth-modal-backdrop');
  const authCloseBtn = document.getElementById('auth-modal-close-btn');
  const authLoginCancelBtn = document.getElementById('auth-login-cancel-btn');
  const authRegCancelBtn = document.getElementById('auth-reg-cancel-btn');
  const authLoginForm = document.getElementById('auth-login-form');
  const authRegisterForm = document.getElementById('auth-register-form');
  const demoResBtn = document.getElementById('demo-fill-resident-btn');
  const demoVolBtn = document.getElementById('demo-fill-volunteer-btn');

  document.querySelectorAll('[data-auth-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      switchAuthModalTab(tabBtn.getAttribute('data-auth-tab'));
    });
  });

  if (authCloseBtn) authCloseBtn.addEventListener('click', closeAuthModal);
  if (authLoginCancelBtn) authLoginCancelBtn.addEventListener('click', closeAuthModal);
  if (authRegCancelBtn) authRegCancelBtn.addEventListener('click', closeAuthModal);
  if (authModalBackdrop) {
    authModalBackdrop.addEventListener('click', (e) => {
      if (e.target === authModalBackdrop) closeAuthModal();
    });
  }

  if (demoResBtn) {
    demoResBtn.addEventListener('click', () => {
      clearAuthErrors();
      const idEl = document.getElementById('login-campus-id');
      const pwEl = document.getElementById('login-password');
      if (idEl) idEl.value = 'GLA2026';
      if (pwEl) pwEl.value = 'gla123';
    });
  }

  if (demoVolBtn) {
    demoVolBtn.addEventListener('click', () => {
      clearAuthErrors();
      const idEl = document.getElementById('login-campus-id');
      const pwEl = document.getElementById('login-password');
      if (idEl) idEl.value = 'VOL001';
      if (pwEl) pwEl.value = 'vol123';
    });
  }

  if (authLoginForm) authLoginForm.addEventListener('submit', handleLoginSubmit);
  if (authRegisterForm) authRegisterForm.addEventListener('submit', handleRegisterSubmit);

  // Search form & sample chips
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeSearch(searchInput?.value || '');
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const errorEl = document.getElementById('search-error');
      if (searchInput.value.trim()) {
        searchInput.classList.remove('is-invalid');
        if (errorEl) errorEl.hidden = true;
      }
    });
  }

  document.querySelectorAll('.sample-chip[data-sample]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const sample = chip.getAttribute('data-sample') || '';
      if (searchInput) searchInput.value = sample;
      executeSearch(sample);
    });
  });

  // Item Guide filters
  document.querySelectorAll('[data-guide-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.guideCategory = btn.getAttribute('data-guide-category') || 'All';
      syncFilterButtons('data-guide-category', state.guideCategory);
      renderItemGuide();
    });
  });

  const guideFilterInput = document.getElementById('guide-filter-input');
  if (guideFilterInput) {
    guideFilterInput.addEventListener('input', () => {
      state.guideSearchText = guideFilterInput.value;
      renderItemGuide();
    });
  }

  // Bin Locations filters
  document.querySelectorAll('[data-bin-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.binCategory = btn.getAttribute('data-bin-category') || 'All';
      syncFilterButtons('data-bin-category', state.binCategory);
      renderBinLocations();
    });
  });

  // Suggest an Item form
  const suggestForm = document.getElementById('suggest-form');
  if (suggestForm) {
    suggestForm.addEventListener('submit', handleSuggestSubmit);
  }

  // Volunteer approval modal
  const approvalForm = document.getElementById('approval-form');
  const modalBackdrop = document.getElementById('approval-modal-backdrop');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');

  if (approvalForm) approvalForm.addEventListener('submit', handleApprovalSubmit);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeApprovalModal);
  if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeApprovalModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        closeApprovalModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (authModalBackdrop && !authModalBackdrop.hidden) {
        closeAuthModal();
      }
      if (modalBackdrop && !modalBackdrop.hidden) {
        closeApprovalModal();
      }
    }
  });

  // Reset Preview Mode sample data
  const resetBtn = document.getElementById('reset-preview-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const fresh = resetPreviewStore();
      state.items = fresh.items;
      state.bins = fresh.bins;
      state.suggestions = fresh.suggestions;
      renderItemGuide();
      renderBinLocations();
      renderSuggestionsTable();
      if (state.lastSearchQuery) {
        executeSearch(state.lastSearchQuery);
      }
    });
  }
}

function initApp() {
  // 1. Bind ALL DOM event listeners synchronously FIRST before any async fetch calls
  wireEventListeners();

  // 2. Restore theme, language, auth session, and initial preview store safely
  const savedTheme = safeStorageGet(THEME_KEY) || 'light';
  const savedLang = safeStorageGet(LANG_KEY) || 'en';
  loadStoredAuth();

  const initialSeed = loadPreviewStore();
  state.items = initialSeed.items;
  state.bins = initialSeed.bins;
  state.suggestions = initialSeed.suggestions;

  applyTheme(savedTheme);
  applyLanguage(savedLang);

  // Optional non-empty URL query support (?q=banana+peel)
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const initialQuery = (urlParams.get('q') || '').trim();
    if (initialQuery) {
      const searchInput = document.getElementById('search-input');
      if (searchInput) searchInput.value = initialQuery;
      executeSearch(initialQuery);
    }
  } catch {
    // Ignore URL parsing issues
  }

  // 3. Probe /api/* asynchronously; falls back gracefully to Frontend Preview Mode
  loadInitialData();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
