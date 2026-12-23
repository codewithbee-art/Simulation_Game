import glob
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HEME_PATH = ROOT / "data" / "specialties" / "hematology.json"

ALLOWED_FREQS = {
    "Every 6 hours as needed",
    "Once daily",
    "Single stat dose",
    "Three times daily",
    "Twice daily",
}
ALLOWED_MEALS = {
    "Before food / Empty stomach",
    "Regardless of meals",
    "With or after food",
}
ALLOWED_DURS = {
    "14 days",
    "3 days",
    "5 days",
    "7 days",
    "Ongoing / Refer to ER",
    "Single dose",
}
ALLOWED_P2_WARNS = {
    "Apply thinly to affected areas only",
    "Avoid NSAIDs/Aspirin",
    "Avoid contact with eyes",
    "Avoid excessive alcohol",
    "Avoid excessive sun exposure and wear sunscreen",
    "Avoid smoking while using nicotine replacement",
    "Avoid spicy, acidic, or very hot foods",
    "Avoid straining during bowel movements",
    "Complete full course even if feeling better",
    "Do not drive or operate machinery if drowsy",
    "Do not stop therapy without medical advice",
    "Do not wear contact lenses until cleared",
    "Increase fluid and dietary fiber intake",
    "Report unexplained muscle pain or weakness",
    "Rest the affected area and avoid heavy strain",
    "Seek emergency care if symptoms worsen",
    "Take with food to protect your stomach",
    "Wash hands before and after applying",
}

NEW_CASES = []

NEW_CASES += [
    {
        "id": "heme_076",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "march-hemoglobinuria-foot-strike-hemolysis-long-distance-runner-reassurance",
        "difficulty": "Medium",
        "patient": {
            "name": "Bishnu Prasad Sharma",
            "age": 24,
            "sex": "Male",
            "voicePitch": 1.0,
            "voiceRate": 1.0,
            "avatarSeed": "adult_male_4",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "118/74 mmHg",
            "hr": "64 bpm",
            "allergies": ["None"],
            "history": [
                "24-year-old marathon runner presenting with transient painless dark red-brown urine (hemoglobinuria) occurring immediately after a 25 km road run on hard asphalt in worn-out running shoes, clearing spontaneously within 24 hours",
                "Labs show mild transient intravascular hemolysis (Hemoglobin 13.4 g/dL, mildly elevated LDH, mildly reduced haptoglobin, urine dipstick positive for blood with zero RBCs on microscopy), completely NORMAL Direct Coombs test, normal G6PD activity, normal CD55/CD59 flow cytometry, and normal renal function (March Hemoglobinuria — Mechanical Foot-Strike Intravascular Hemolysis)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, right after running twenty-five kilometers on hard pavement in old shoes, I passed dark brown urine with zero red cells under the microscope that cleared within a day, and my Coombs test, G6PD, and PNH flow cytometry are all normal.",
        "dialogue_ne": "डाक्टर साब, पुरानो जुत्ता लगाएर पक्की सडकमा २५ किलोमिटर दौडिएलगत्तै मेरो पिसाब गाढा रातो-खैरो (माइक्रोस्कोपमा RBC शून्य तर हिमोग्लोबिनयुरिया) आयो जुन एक दिनमै आफैं सफा भयो, अनि कुम्ब्स टेस्ट, G6PD र PNH जाँच सबै सामान्य (मार्च हिमोग्लोबिनयुरिया) देखिएका छन्।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Reassurance + Well-cushioned shock-absorbing running footwear & Softer running surfaces + Adequate hydration (benign self-limited mechanical plantar capillary RBC trauma; no immunosuppressive therapy or splenectomy needed)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Conservative management with cushioned insoles/running shoes, softer training surfaces, and hydration counseling after confirming benign March Hemoglobinuria (normal Coombs, G6PD & CD55/CD59)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe High-dose Oral Prednisolone 60mg daily + Rituximab",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate surgical splenectomy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Perform splenectomy and administer high-dose corticosteroids + Eculizumab in benign runner's March Hemoglobinuria (exposes healthy athlete to severe immunosuppression & post-splenectomy sepsis)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "14 days",
            "requiredWarnings": [
                "Increase fluid and dietary fiber intake",
                "Rest the affected area and avoid heavy strain",
                "Seek emergency care if symptoms worsen",
            ],
        },
        "outcomes": {
            "optimal": "Reassuring the runner and advising well-cushioned shock-absorbing running shoes, running on softer grass/track surfaces instead of concrete/asphalt, and maintaining good hydration resolve benign March Hemoglobinuria without unnecessary medications or surgery.",
            "interactionWarning": "Keep the Mechanical (Traumatic) Intravascular Hemolysis trio in mind: (1) March Hemoglobinuria (repetitive plantar foot-strike trauma in runners/soldiers/conga drummers -> transient hemoglobinuria, normal smear/Coombs/CD55-59 -> cushioned shoes & reassurance); (2) Prosthetic Heart Valve / Severe Aortic Stenosis shear hemolysis (schistocytes on smear!); (3) Microangiopathic Hemolytic Anemia (TTP/HUS/DIC -> schistocytes + thrombocytopenia)!",
            "wrong": "Marathon runner / hard surface + transient post-exercise dark hemoglobinuria (dipstick blood+, 0 RBCs on microscopy) + normal Coombs/G6PD/CD55-59 is March Hemoglobinuria—Reassurance + Cushioned Footwear + Hydration.",
            "dangerous": "Subjecting a healthy athlete with benign mechanical hemolysis to splenectomy or immunosuppressive drugs causes serious iatrogenic harm.",
        },
        "outcomes_ne": {
            "optimal": "मार्च हिमोग्लोबिनयुरिया (पक्की सडकमा लामो दौड/मार्चपछि पैतालाको रगत नलीमा यान्त्रिक ठोक्काइले रातो रक्तकोष फुटेर अस्थायी रूपमा गाढा पिसाब आउने, कुम्ब्स/G6PD/PNH सामान्य) सामान्य अवस्था हो; आश्वासन दिई कुसनयुक्त जुत्ता लगाउने, नरम मैदानमा दौडिने र पर्याप्त पानी पिउन सल्लाह दिनुपर्छ।",
            "interactionWarning": "यसमा रगतको स्मेयरमा सिस्टोसाइट्स देखिँदैनन् र २४–४८ घण्टामा पिसाब आफैं सामान्य हुन्छ।",
            "wrong": "उच्च मात्राको स्टेरोइड दिनु या स्प्लेनेक्टोमी शल्यक्रिया गर्नु गलत हो।",
            "dangerous": "स्वस्थ धावकमा अनावश्यक स्प्लेनेक्टोमी र इम्युनोसप्रेसन गर्दा गम्भीर संक्रमणको जोखिम हुन्छ।",
        },
        "clinicalPearl": "March Hemoglobinuria (repetitive mechanical plantar trauma during long-distance running/marching on hard pavement -> transient intravascular hemolysis & dark hemoglobinuria [dipstick blood+, 0 RBCs] clearing in 24–48h; normal Coombs, G6PD, PNH & smear): Reassurance + Cushioned shock-absorbing shoes + Softer running surface + Hydration!",
        "pearl_ne": "मार्च हिमोग्लोबिनयुरिया (पक्की बाटोमा लामो दौड/मार्चपछि पैतालामा यान्त्रिक दबाबले रातो रक्तकोष फुट्दा २४–४८ घण्टामा आफैं निको हुने गाढा पिसाब; कुम्ब्स, G6PD र PNH सामान्य) मा आश्वासन, कुसनयुक्त जुत्ता, नरम सतह र पर्याप्त पानी मात्र चाहिन्छ।",
    },
    {
        "id": "heme_077",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "prosthetic-heart-valve-macroangiopathic-hemolytic-anemia-schistocytes-echo",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Bhandari",
            "age": 63,
            "sex": "Male",
            "voicePitch": 0.92,
            "voiceRate": 0.94,
            "avatarSeed": "senior_male_3",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "124/72 mmHg",
            "hr": "92 bpm",
            "allergies": ["None"],
            "history": [
                "63-year-old man who had a mechanical mitral/aortic valve replacement 1 year ago presenting with progressive fatigue, mild scleral icterus, dark urine, and a new holosystolic / diastolic paravalvular regurgitant murmur",
                "Labs show mechanical shear hemolytic anemia: Hemoglobin 8.3 g/dL, elevated reticulocytes (9.8%), markedly elevated LDH (1,280 U/L), undetectable haptoglobin, elevated indirect bilirubin, negative Direct Coombs test, normal platelet count (235,000/uL — excluding TTP/DIC!), and abundant fragmented SCHISTOCYTES on peripheral blood smear, with Transesophageal Echocardiogram (TEE) confirming a moderate-to-severe paravalvular leak (Prosthetic Valve Mechanical Hemolytic Anemia)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, a year after my mechanical heart valve surgery, I developed fatigue, dark urine, a new heart murmur, hemoglobin of 8.3, high LDH of 1,280, schistocytes on my blood smear with normal platelets, and a paravalvular leak on echocardiogram.",
        "dialogue_ne": "डाक्टर साब, मेकानिकल मुटुको भल्भ प्रत्यारोपण गरेको एक वर्षपछि मलाई थकान, गाढा पिसाब, मुटुमा नयाँ मर्मर, हिमोग्लोबिन ८.३ कम, LDH १,२८० उच्च, सामान्य प्लेटलेट हुँदाहुँदै ब्लड स्मेयरमा सिस्टोसाइट्स र इकोकार्डियोग्राममा भल्भ छेउबाट चुहावट (प्याराभल्भुलर लिक हेमोलाइसिस) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Oral Folic Acid + Oral/IV Iron supplementation (replaces chronic urinary hemosiderin iron loss!) + Cardiology/Cardiothoracic Surgery evaluation for transcatheter closure or surgical repair of the paravalvular leak",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Replenish folate and urinary iron losses (Folic acid + Iron) while referring to Structural Heart / Cardiothoracic Surgery for definitive paravalvular leak closure or valve revision",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Stop chronic Warfarin anticoagulation immediately for a mechanical mitral valve",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate emergency splenectomy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Discontinue Warfarin anticoagulation in a mechanical heart valve patient and perform splenectomy (causes catastrophic mechanical valve thrombosis & stroke)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Starting daily Oral Folic Acid plus Iron supplementation (because chronic intravascular hemoglobinuria/hemosiderinuria depletes body iron stores!) while referring to Cardiology / Cardiothoracic Surgery for percutaneous transcatheter closure or surgical repair of the paravalvular leak (and continuing therapeutic Warfarin anticoagulation!) resolves prosthetic valve shear hemolysis safely.",
            "interactionWarning": "Notice how Prosthetic Valve Shear Hemolysis differs from TTP/HUS/DIC: BOTH show fragmented SCHISTOCYTES on peripheral smear, high LDH, and low haptoglobin, BUT Prosthetic Valve / Severe Aortic Stenosis Hemolysis has a NORMAL platelet count and occurs in a patient with a mechanical valve or paravalvular leak (and uniquely causes urinary iron loss requiring BOTH Folate AND Iron)!",
            "wrong": "Mechanical heart valve + paravalvular leak + hemolytic anemia + schistocytes + NORMAL platelets + negative Coombs is Prosthetic Valve Mechanical Hemolytic Anemia—treat with Folic Acid + Iron + Paravalvular Leak Closure / Valve Repair (continue Warfarin!).",
            "dangerous": "Stopping Warfarin in a patient with a mechanical heart valve causes rapid prosthetic valve thrombosis, systemic embolism, and cardiogenic death.",
        },
        "outcomes_ne": {
            "optimal": "प्रोस्थेटिक हार्ट भल्भ मेकानिकल हेमोलाइटिक एनिमिया (मेकानिकल भल्भ वा प्याराभल्भुलर लिकमा यान्त्रिक घर्षणले रातो रक्तकोष फुट्दा: सामान्य प्लेटलेट तर सिस्टोसाइट्स, उच्च LDH, नेगेटिभ कुम्ब्स र पिसाबबाट आइरन खेर जाने) मा खाने फोलिक एसिड + आइरन पूर्ति (पिसाबबाट खेर गएको आइरन भर्न) गरी कार्डियोलोजी/हार्ट सर्जरीद्वारा प्याराभल्भुलर लिक मर्मत गर्नुपर्छ (वार्फारिन जारी राख्ने)।",
            "interactionWarning": "TTP/DIC मा सिस्टोसाइट्ससँगै प्लेटलेट निकै कम हुन्छ, तर प्रोस्थेटिक भल्भ हेमोलाइसिसमा प्लेटलेट सामान्य रहन्छ।",
            "wrong": "मेकानिकल भल्भमा वार्फारिन रोक्नु या स्प्लेनेक्टोमी गर्नु प्राणघातक हुन्छ।",
            "dangerous": "मेकानिकल भल्भमा वार्फारिन बन्द गर्दा भल्भमा रगत जमेर स्ट्रोक र हृदयघात हुन्छ।",
        },
        "clinicalPearl": "Prosthetic Valve Mechanical Hemolytic Anemia (turbulent shear stress across mechanical heart valve / paravalvular leak -> intravascular RBC fragmentation -> SCHISTOCYTES on smear, high LDH, low haptoglobin, negative Coombs, NORMAL platelets [vs. TTP/DIC: low platelets], urinary hemosiderin iron loss): Folic Acid + Iron replacement + Paravalvular leak closure / Valve revision (continue Warfarin!).",
        "pearl_ne": "प्रोस्थेटिक हार्ट भल्भ मेकानिकल हेमोलाइटिक एनिमिया (मेकानिकल भल्भ/प्याराभल्भुलर लिकको घर्षणले सिस्टोसाइट्स बन्ने, उच्च LDH, नेगेटिभ कुम्ब्स, सामान्य प्लेटलेट र पिसाबबाट आइरन खेर जाने) को उपचार फोलिक एसिड + आइरन पूर्ति र प्याराभल्भुलर लिक मर्मत हो (वार्फारिन नरोक्नुहोस्)।",
    },
    {
        "id": "heme_078",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "hypersplenism-cirrhosis-portal-hypertension-splenic-sequestration-pancytopenia",
        "difficulty": "Medium",
        "patient": {
            "name": "Bishnu Prasad Karki",
            "age": 55,
            "sex": "Male",
            "voicePitch": 0.94,
            "voiceRate": 0.96,
            "avatarSeed": "senior_male_4",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "112/68 mmHg",
            "hr": "82 bpm",
            "allergies": ["None"],
            "history": [
                "55-year-old man with compensated Hepatitis B cirrhosis and portal hypertension (esophageal varices, spider angiomas, palmar erythema, and prominent splenomegaly 6 cm below left costal margin) presenting with mild-to-moderate asymptomatic pancytopenia",
                "Labs show Hemoglobin 10.6 g/dL, WBC 3,100/uL (ANC 1,850/uL), Platelets 64,000/uL, elevated reticulocytes (3.2%), normal B12/folate, no blasts or teardrop cells on peripheral smear, and hypercellular bone marrow with normal trilineage maturation (Hypersplenism secondary to Portal Hypertension)",
                "No active variceal bleeding; no drug allergies",
            ],
        },
        "dialogue": "Doctor, I have cirrhosis with portal hypertension and an enlarged spleen, and my blood counts show mild pancytopenia with hemoglobin of 10.6, white cells of 3,100, platelets of 64,000, normal bone marrow biopsy, and no active bleeding.",
        "dialogue_ne": "डाक्टर साब, कलेजोको सिरोसिस र पोर्टल हाइपरटेन्सनका कारण फियो सुन्निएको मलाई हल्का प्यानसाइटोपेनिया (हिमोग्लोबिन १०.६, WBC ३,१००, प्लेटलेट ६४,०००) देखिएको छ तर बोन म्यारो बायोप्सी सामान्य छ र सक्रिय रक्तस्राव छैन (हाइपरस्प्लेनिज्म)।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Treat underlying Cirrhosis & Portal Hypertension (Entecavir/Tenofovir antiviral therapy + Non-selective Beta-blocker [Carvedilol/Propranolol] for portal pressure reduction) + Observation without unnecessary splenectomy or routine transfusions (avoid NSAIDs/Aspirin)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Manage underlying portal hypertension and chronic liver disease conservatively (reserve platelet transfusion/TPO agonist [Avatrombopag/Lusutrombopag] ONLY prior to high-risk invasive procedures; avoid surgical splenectomy due to high portal-vein thrombosis/bleeding risk)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Perform immediate open surgical splenectomy in a cirrhotic patient with portal hypertension and varices",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Ibuprofen 800mg TID + Aspirin 325mg daily",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Perform open splenectomy and prescribe Aspirin + Ibuprofen in a cirrhotic portal-hypertension patient with platelets 64,000/uL (causes massive variceal/surgical hemorrhage & portal vein thrombosis)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Avoid NSAIDs/Aspirin",
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
            ],
        },
        "outcomes": {
            "optimal": "Treating the underlying Hepatitis B cirrhosis and portal hypertension (antiviral therapy plus non-selective beta-blocker portal pressure reduction) and observing mild-to-moderate asymptomatic cytopenias conservatively without surgical splenectomy or routine blood transfusions (while avoiding NSAIDs/Aspirin and using periprocedural TPO-receptor agonists like Avatrombopag only before invasive procedures) manage Cirrhotic Hypersplenism safely.",
            "interactionWarning": "Compare Aplastic Anemia (`heme_037`: pancytopenia + NO splenomegaly + hypocellular FATTY bone marrow) vs. Hypersplenism (`heme_078`: cirrhosis/portal hypertension + SPLENOMEGALY + pancytopenia + HYPERCELLULAR compensatory bone marrow -> up to 90% of platelets can pool inside an enlarged congestive spleen)!",
            "wrong": "Cirrhosis + portal hypertension + splenomegaly + mild-to-moderate pancytopenia + hypercellular normal bone marrow is Hypersplenism—treat underlying cirrhosis/portal hypertension + Conservative observation (AVOID surgical splenectomy & NSAIDs!).",
            "dangerous": "Surgical splenectomy in portal hypertension carries high mortality from collateral hemorrhage and portal/splenic vein thrombosis, while NSAIDs trigger fatal variceal bleeding.",
        },
        "outcomes_ne": {
            "optimal": "हाइपरस्प्लेनिज्म (सिरोसिस र पोर्टल हाइपरटेन्सनका कारण सुन्निएको फियोमा रक्तकोषहरू थुप्रिँदा हुने हल्का प्यानसाइटोपेनिया तर सामान्य बोन म्यारो) मा मूल कलेजो रोग र पोर्टल हाइपरटेन्सनको उपचार (एन्टिभाइरल + नन-सेलेक्टिभ बिटा-ब्लकर) गरी अनावश्यक स्प्लेनेक्टोमी नगरी निगरानी राख्नुपर्छ (NSAIDs/एस्पिरिन बार्नुहोस्)।",
            "interactionWarning": "एप्लास्टिक एनिमियामा फियो सुन्निँदैन र बोन म्यारो खाली हुन्छ, जबकि हाइपरस्प्लेनिज्ममा फियो ठूलो हुन्छ र बोन म्यारो सामान्य/सक्रिय हुन्छ।",
            "wrong": "पोर्टल हाइपरटेन्सनमा स्प्लेनेक्टोमी शल्यक्रिया गर्नु या NSAIDs दिनु प्राणघातक हुन्छ।",
            "dangerous": "सिरोसिस र पोर्टल हाइपरटेन्सनमा स्प्लेनेक्टोमी र NSAIDs दिँदा भेरिसियल रक्तस्राव र पोर्टल भेन थ्रम्बोसिस हुन्छ।",
        },
        "clinicalPearl": "Hypersplenism (cirrhosis/portal hypertension or chronic splenic congestion -> splenic pooling/sequestration of RBCs, WBCs & up to 90% of platelets -> mild-to-moderate pancytopenia with SPLENOMEGALY and HYPERCELLULAR normal bone marrow): Treat underlying liver disease/portal hypertension + Observation (AVOID surgical splenectomy & NSAIDs; use Avatrombopag/Lusutrombopag ONLY before invasive procedures!).",
        "pearl_ne": "हाइपरस्प्लेनिज्म (सिरोसिस/पोर्टल हाइपरटेन्सनले सुन्निएको फियोमा रक्तकोष थुप्रिँदा हुने प्यानसाइटोपेनिया तर सामान्य बोन म्यारो) को उपचार मूल कलेजो रोग/पोर्टल हाइपरटेन्सन नियन्त्रण र निगरानी हो (स्प्लेनेक्टोमी र NSAIDs निषेधित छन्)।",
    },
    {
        "id": "heme_079",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "waldenstrom-bing-neel-or-cryoglobulin-vs-cold-agglutinin-raynaud-warmth",
        "difficulty": "Medium",
        "patient": {
            "name": "Bishnu Maya Poudel",
            "age": 31,
            "sex": "Female",
            "voicePitch": 1.08,
            "voiceRate": 1.0,
            "avatarSeed": "adult_female_5",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "116/72 mmHg",
            "hr": "76 bpm",
            "allergies": ["None"],
            "history": [
                "31-year-old woman with diffuse cutaneous Systemic Sclerosis (scleroderma) presenting with severe cold-induced triphasic color changes in her fingers (well-demarcated white pallor -> blue cyanosis -> red hyperemia) accompanied by painful fingertip ischemic digital ulcers",
                "Labs show normal CBC, negative Direct Coombs test, negative cold agglutinins, negative cryoglobulins, positive ANA and anti-Scl-70 (topoisomerase I) antibodies, and abnormal nailfold capillaroscopy (Secondary Raynaud Phenomenon with Digital Ischemia)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, in cold weather my fingers turn sharply white, then blue, then red with painful fingertip ulcers alongside my scleroderma, and my blood counts, Coombs test, cold agglutinins, and cryoglobulins are all normal.",
        "dialogue_ne": "डाक्टर साब, चिसो मौसममा स्क्लेरोडर्मासँगै मेरा औंलाहरू सुरुमा सेतो, त्यसपछि नीलो र रातो हुने तथा औंलाको टुप्पोमा दुख्ने अल्सर (सेकेन्डरी रेनड फेनोमेनन) भइरहेको छ, तर रगतको मात्रा, कुम्ब्स टेस्ट, कोल्ड अग्लुटिनिन र क्रायोग्लोबुलिन सामान्य छन्।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Cold avoidance / Core & hand thermal protection + Dihydropyridine Calcium Channel Blocker FIRST-LINE (Oral Nifedipine extended-release or Amlodipine) + PDE-5 inhibitor (Sildenafil) or IV Iloprost prostacyclin for digital ulcers (strictly avoid Beta-blockers & smoking!)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Vasodilator therapy with a dihydropyridine calcium channel blocker (Amlodipine/Nifedipine — 1st-line) plus Sildenafil for ischemic fingertip ulcers + Strict cold/nicotine/sympathomimetic avoidance",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Propranolol 80mg BID + Pseudoephedrine decongestant",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate therapeutic plasmapheresis and Rituximab",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Prescribe non-selective Propranolol + Pseudoephedrine + Ergotamine in a scleroderma patient with ischemic digital ulcers (triggers unopposed alpha-adrenergic vasospasm & digital gangrene amputation)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Avoid smoking while using nicotine replacement",
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
            ],
        },
        "outcomes": {
            "optimal": "Enforcing strict core/extremity warmth and smoking cessation, starting a dihydropyridine Calcium Channel Blocker first-line (Oral Nifedipine XL or Amlodipine), and adding a phosphodiesterase-5 inhibitor (Sildenafil) or IV prostacyclin (Iloprost) for active ischemic fingertip ulcers—while strictly avoiding beta-blockers, decongestants, and ergotamines—prevent digital gangrene in Secondary Raynaud Phenomenon.",
            "interactionWarning": "Distinguish Cold-Induced Acral Color Changes on boards: (1) Raynaud Phenomenon = episodic triphasic vasospasm (sharply demarcated white -> blue -> red) with normal CBC/Coombs -> Calcium Channel Blocker (Nifedipine/Amlodipine) +/- Sildenafil; (2) Cold Agglutinin Disease = persistent dusky acrocyanosis + IgM hemolytic anemia + RBC clumping + C3d Coombs+ -> Keep warm + Rituximab; (3) Cryoglobulinemia = palpable purpura + low C4 + HCV -> HCV DAAs + Rituximab!",
            "wrong": "Scleroderma + cold-induced triphasic finger color changes (white -> blue -> red) + fingertip ulcers + normal CBC/Coombs/cryoglobulins is Secondary Raynaud Phenomenon—treat with Warmth + Dihydropyridine CCB (Nifedipine/Amlodipine) + Sildenafil (AVOID Beta-blockers & smoking!).",
            "dangerous": "Giving beta-blockers, alpha-agonist decongestants, or ergotamines causes severe digital arterial vasospasm and fingertip auto-amputation.",
        },
        "outcomes_ne": {
            "optimal": "सेकेन्डरी रेनड फेनोमेनन (स्क्लेरोडर्मा: चिसोमा औंलाहरू क्रमशः सेतो -> नीलो -> रातो हुने र औंलाको टुप्पोमा अल्सर, सामान्य CBC र कुम्ब्स) को उपचार न्यानो राख्ने, धुम्रपान त्याग, डाइहाइड्रोपाइरिडिन क्याल्सियम च्यानल ब्लकर (निफेडिपिन वा एम्लोडिपिन) र अल्सर भए सिल्डेनाफिल/IV इलोप्रोस्ट हो (बिटा-ब्लकर र डिकन्जेस्टेन्ट निषेधित छन्)।",
            "interactionWarning": "कोल्ड अग्लुटिनिन डिजिजमा हेमोलाइटिक एनिमिया र C3d पोजेटिभ कुम्ब्स हुन्छ भने रेनड फेनोमेननमा रक्तकोष सामान्य रहन्छ र रक्तनली खुम्चिने समस्या हुन्छ।",
            "wrong": "प्रोप्रानोलोल र स्यूडोइफेड्रिन दिनु प्राणघातक हुन्छ।",
            "dangerous": "बिटा-ब्लकर र डिकन्जेस्टेन्ट दिँदा औंलाको रक्तनली पूरै बन्द भएर ग्याङ्ग्रिन हुन्छ।",
        },
        "clinicalPearl": "Secondary Raynaud Phenomenon (Systemic Sclerosis / SLE -> episodic triphasic digital vasospasm [white pallor -> blue cyanosis -> red hyperemia] + ischemic fingertip ulcers; normal CBC/Coombs/cryoglobulins): Keep warm + Smoking cessation + 1st-line Dihydropyridine Calcium Channel Blocker (Nifedipine XL / Amlodipine) + Sildenafil / IV Iloprost for digital ulcers (AVOID Beta-blockers, decongestants & ergotamines!).",
        "pearl_ne": "सेकेन्डरी रेनड फेनोमेनन (स्क्लेरोडर्मा: चिसोमा औंलाहरू सेतो -> नीलो -> रातो हुने र औंलाको टुप्पोमा अल्सर, सामान्य CBC/कुम्ब्स) को उपचार न्यानो राख्ने, धुम्रपान त्याग, डाइहाइड्रोपाइरिडिन क्याल्सियम च्यानल ब्लकर (निफेडिपिन/एम्लोडिपिन) र अल्सर भए सिल्डेनाफिल हो (बिटा-ब्लकर निषेधित)।",
    },
]
NEW_CASES += [
    {
        "id": "heme_080",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "fanconi-anemia-inherited-bone-marrow-failure-absent-thumbs-diepoxybutane-hsct",
        "difficulty": "Hard",
        "patient": {
            "name": "Aarav Prasad Karki",
            "age": 7,
            "sex": "Male",
            "voicePitch": 1.22,
            "voiceRate": 1.02,
            "avatarSeed": "young_male_5",
        },
        "vitals": {
            "temp": "36.8°C",
            "bp": "96/60 mmHg",
            "hr": "112 bpm",
            "allergies": ["None"],
            "history": [
                "7-year-old boy with short stature, café-au-lait skin spots, microcephaly, bilateral absent thumbs and hypoplastic radii, and horseshoe kidney presenting with progressive pallor, petechiae, and fatigue",
                "Labs show progressive pancytopenia (Hemoglobin 7.4 g/dL, MCV 104 fL macrocytic, WBC 2,400/uL, platelets 28,000/uL), elevated fetal hemoglobin (HbF 12%), hypocellular bone marrow biopsy, and markedly increased chromosomal breakage on Diepoxybutane (DEB) / Mitomycin C lymphocyte testing (Fanconi Anemia — Autosomal Recessive DNA Interstrand Crosslink Repair Defect)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, our seven-year-old son who was born with absent thumbs, short stature, café-au-lait spots, and a horseshoe kidney now has low red cells, white cells, and platelets with a hypocellular bone marrow and positive diepoxybutane chromosomal breakage test.",
        "dialogue_ne": "डाक्टर साब, जन्मिँदा बूढीऔंला नभएको, होचो कद, छालामा क्याफे-ओ-लेट दाग र हर्सशु मिर्गौला भएको ७ वर्षको हाम्रो छोरामा अहिले RBC, WBC र प्लेटलेट तीनै कम (प्यानसाइटोपेनिया), हाइपोसेलुलर बोन म्यारो र डाइइपोक्सिब्युटेन (DEB) क्रोमोजोमल ब्रेकेज टेस्ट पोजेटिभ (फ्यान्कोनी एनिमिया) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Pediatric Hematology / Bone Marrow Transplant referral for Allogeneic Hematopoietic Stem Cell Transplantation (with reduced-intensity fludarabine conditioning to avoid fatal DNA-crosslinking alkylator/radiation toxicity!) + Leukoreduced/irradiated transfusions & Androgen (Oxymetholone/Danazol) bridge",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Refer to Specialized Pediatric Bone Marrow Transplant Center for curative Allogeneic HSCT using Fanconi-adapted low-dose conditioning + Irradiated/leukoreduced blood products (never from family donors) & Malignancy surveillance",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Administer standard high-dose Busulfan + Cyclophosphamide myeloablative conditioning and high-dose total body irradiation",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Ibuprofen 200mg TID + Aspirin 325mg daily",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Administer standard high-dose DNA-crosslinking alkylators (Busulfan/Cyclophosphamide) + High-dose radiation in Fanconi Anemia (causes catastrophic mucositis, multiorgan necrosis & death due to defective DNA crosslink repair)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Avoid NSAIDs/Aspirin",
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
            ],
        },
        "outcomes": {
            "optimal": "Referring promptly to a Specialized Pediatric Bone Marrow Transplant Center for curative Allogeneic Hematopoietic Stem Cell Transplantation using reduced-intensity Fludarabine-based conditioning (avoiding standard high-dose alkylating agents and radiation, which cause lethal tissue necrosis in patients unable to repair DNA interstrand crosslinks!), providing leukoreduced/irradiated non-family blood transfusions, and maintaining lifelong surveillance for secondary AML and head/neck/anogenital squamous cell carcinomas manage Fanconi Anemia optimally.",
            "interactionWarning": "Master the Congenital Bone Marrow Failure Syndromes contrast: (1) Fanconi Anemia (autosomal recessive DNA interstrand crosslink repair defect -> short stature, café-au-lait spots, radial ray / absent thumbs, horseshoe kidney -> pancytopenia + macrocytosis + high HbF -> Diepoxybutane [DEB] chromosomal breakage test); (2) Diamond-Blackfan Anemia (ribosomal protein RPS19 defect -> pure red cell aplasia in infant <1 yr with triphalangeal thumbs, cleft palate, webbed neck, elevated erythrocyte adenosine deaminase [eADA], NORMAL WBC & Platelets -> Prednisone + RBC transfusions)!",
            "wrong": "Child + short stature + café-au-lait spots + absent thumbs/radii + horseshoe kidney + pancytopenia + hypocellular marrow + positive Diepoxybutane (DEB) test is Fanconi Anemia—refer for Reduced-Intensity Allogeneic HSCT (+ irradiated non-family blood products).",
            "dangerous": "Giving standard-dose alkylating chemotherapy or radiation to a Fanconi anemia patient causes fatal multiorgan DNA-damage toxicity.",
        },
        "outcomes_ne": {
            "optimal": "फ्यान्कोनी एनिमिया (अटोसोमल रिसेसिभ DNA क्रसलिङ्क मर्मत दोष: होचो कद, क्याफे-ओ-लेट दाग, बूढीऔंला नहुने, हर्सशु मिर्गौला, प्यानसाइटोपेनिया र डाइइपोक्सिब्युटेन DEB क्रोमोजोमल ब्रेकेज टेस्ट पोजेटिभ) मा कम-तीव्रता (Reduced-intensity) कन्डिसनिङसहित एलोजेनिक बोन म्यारो प्रत्यारोपण (Allogeneic HSCT) र इरेडिएटेड गैर-पारिवारिक रगत दिनुपर्छ (मानक उच्च-मात्राको केमो/विकिरण निषेधित छ)।",
            "interactionWarning": "डायमन्ड-ब्ल्याकफ्यान एनिमियामा शिशुमा रातो रक्तकोष मात्र कम हुन्छ र ट्राइफ्यालन्जियल बूढीऔंला हुन्छ, जबकि फ्यान्कोनी एनिमियामा प्यानसाइटोपेनिया र बूढीऔंला अनुपस्थित हुन्छ।",
            "wrong": "उच्च-मात्राको ब्युसल्फान/साइक्लोफोस्फामाइड वा NSAIDs दिनु प्राणघातक हुन्छ।",
            "dangerous": "DNA मर्मत गर्न नसक्ने फ्यान्कोनी एनिमियामा मानक केमो/विकिरण दिँदा बहु-अङ्ग नेक्रोसिस भई मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Fanconi Anemia (autosomal recessive DNA interstrand crosslink repair defect -> short stature, café-au-lait spots, absent thumbs/hypoplastic radii, horseshoe kidney -> pancytopenia + macrocytosis + high HbF + hypocellular marrow; high risk of AML & squamous cell carcinomas; diagnosed by Diepoxybutane [DEB] / Mitomycin C chromosomal breakage test): Allogeneic HSCT with REDUCED-INTENSITY conditioning (standard alkylators/radiation are lethal!) + irradiated non-family transfusions!",
        "pearl_ne": "फ्यान्कोनी एनिमिया (DNA क्रसलिङ्क मर्मत दोष: होचो कद, क्याफे-ओ-लेट दाग, बूढीऔंला नहुने, हर्सशु मिर्गौला, प्यानसाइटोपेनिया र पोजेटिभ DEB क्रोमोजोमल ब्रेकेज टेस्ट) को उपचार कम-तीव्रता कन्डिसनिङसहित एलोजेनिक HSCT हो (मानक उच्च-मात्राको केमो/विकिरण निषेधित छ)।",
    },
    {
        "id": "heme_081",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "diamond-blackfan-anemia-rps19-infant-pure-red-cell-aplasia-triphalangeal-thumb",
        "difficulty": "Hard",
        "patient": {
            "name": "Aanya Kumari Sharma",
            "age": 1,
            "sex": "Female",
            "voicePitch": 1.26,
            "voiceRate": 1.06,
            "avatarSeed": "young_female_6",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "80/48 mmHg",
            "hr": "146 bpm",
            "allergies": ["None"],
            "history": [
                "4-month-old infant girl with craniofacial dysmorphism (cleft palate, hypertelorism), webbed neck, and triphalangeal thumbs presenting with progressive severe pallor, poor feeding, and tachycardia",
                "Labs show severe macrocytic anemia (Hemoglobin 5.4 g/dL, MCV 106 fL) with profound RETICULOCYTOPENIA (0.1%), COMPLETELY NORMAL WBC (8,200/uL) and NORMAL Platelets (310,000/uL), elevated fetal hemoglobin (HbF), markedly elevated Erythrocyte Adenosine Deaminase (eADA), bone marrow showing isolated absence of erythroid precursors, and heterozygous RPS19 ribosomal protein gene mutation (Diamond-Blackfan Anemia)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, our four-month-old baby girl with triphalangeal thumbs and a cleft palate has severe anemia with hemoglobin of 5.4 and near-zero reticulocytes of 0.1%, completely normal white cells and platelets, high erythrocyte adenosine deaminase, and an RPS19 mutation.",
        "dialogue_ne": "डाक्टर साब, ट्राइफ्यालन्जियल बूढीऔंला र तालु फाटेकी ४ महिनाकी हाम्री छोरीमा हिमोग्लोबिन ५.४ अत्यन्त कम र रेटिकुलोसाइट ०.१% शून्यप्रायः छ, तर सेतो रक्तकोष र प्लेटलेट पूरै सामान्य, इरिथ्रोसाइट एडेनोसिन डिएमिनेज (eADA) उच्च र RPS19 जिन उत्परिवर्तन (डायमन्ड-ब्ल्याकफ्यान एनिमिया) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Leukoreduced Packed RBC Transfusion support (especially during infancy <1 yr to avoid steroid growth suppression) + Oral Corticosteroids (Prednisolone — initiated after ~1 year of age; ~80% respond!) + Iron chelation & Allogeneic HSCT evaluation if steroid-refractory",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Pediatric Hematology management: Supportive PRBC transfusions in early infancy followed by Oral Prednisolone therapy (with iron chelation for chronic transfusion burden and HSCT option for steroid-nonresponders)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Ferrous Sulfate 200mg daily alone without RBC transfusion at Hemoglobin 5.4 g/dL",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate emergency splenectomy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold Packed RBC transfusion in a 4-month-old infant with Hemoglobin 5.4 g/dL and HR 146 bpm and perform splenectomy (causes fatal high-output heart failure arrest)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Supporting the infant with leukoreduced Packed RBC transfusions during the first year of life (deferring chronic glucocorticoids until ~12 months of age to minimize severe linear growth and neurodevelopmental suppression), followed by an Oral Prednisolone trial (~80% achieve erythroid response!), iron chelation as needed, and Allogeneic HSCT for steroid-refractory patients manage Diamond-Blackfan Anemia safely.",
            "interactionWarning": "Keep the Diamond-Blackfan Anemia (DBA) board checklist sharp: Ribosomopathy (RPS19 mutation #1) -> presents in infancy (<1 year) with congenital anomalies (triphalangeal thumbs, cleft palate, webbed neck, congenital heart defects) + pure red cell aplasia (severe macrocytic anemia + reticulocytopenia + NORMAL WBC & Platelets + elevated eADA & HbF)!",
            "wrong": "Infant (<1 yr) + triphalangeal thumbs/cleft palate + severe macrocytic anemia + reticulocytopenia + NORMAL WBC & Platelets + elevated eADA + RPS19 mutation is Diamond-Blackfan Anemia—treat with PRBC Transfusions (infancy) + Oral Prednisolone (after ~1 yr) (+/- Iron chelation / HSCT).",
            "dangerous": "Withholding red blood cell transfusion at Hemoglobin 5.4 g/dL with tachycardia in a 4-month-old infant precipitates lethal hypoxic heart failure.",
        },
        "outcomes_ne": {
            "optimal": "डायमन्ड-ब्ल्याकफ्यान एनिमिया (RPS19 राइबोसोमल प्रोटिन उत्परिवर्तन: शिशु <१ वर्षमा ट्राइफ्यालन्जियल बूढीऔंला, तालु फाटेको, गम्भीर म्याक्रोसाइटिक एनिमिया, रेटिकुलोसाइट <१% तर WBC र प्लेटलेट पूरै सामान्य, उच्च eADA) मा शिशु अवस्थामा प्याक्ड RBC रगत चढाउने र ~१ वर्ष उमेरपछि खाने प्रेड्निसोलोन सुरु गर्नुपर्छ (निको नभए आइरन किलेसन/HSCT)।",
            "interactionWarning": "यसमा इरिथ्रोसाइट एडेनोसिन डिएमिनेज (eADA) र भ्रूण हिमोग्लोबिन (HbF) उच्च हुन्छन्, जबकि पार्भोभाइरस B19 एप्लास्टिक क्राइसिसमा eADA सामान्य हुन्छ।",
            "wrong": "हिमोग्लोबिन ५.४ हुँदा रगत नदिई आइरन मात्र दिनु या स्प्लेनेक्टोमी गर्नु प्राणघातक हुन्छ।",
            "dangerous": "४ महिनाको शिशुमा Hb ५.४ र मुटुको धड्कन १४६ हुँदा रगत नदिँदा हार्ट फेलियर भई मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Diamond-Blackfan Anemia (congenital ribosomopathy: RPS19 mutation #1 -> presents in infancy <1 yr with triphalangeal thumbs, cleft palate, webbed neck + pure red cell aplasia: severe macrocytic anemia + RETICULOCYTOPENIA [<1%] with NORMAL WBC & NORMAL Platelets, elevated HbF & elevated Erythrocyte Adenosine Deaminase [eADA]): PRBC Transfusions (in infancy <1 yr) -> Oral Prednisolone (after ~1 yr) (+/- Iron chelation / HSCT)!",
        "pearl_ne": "डायमन्ड-ब्ल्याकफ्यान एनिमिया (RPS19 उत्परिवर्तन: शिशु <१ वर्षमा ट्राइफ्यालन्जियल बूढीऔंला, तालु फाटेको, गम्भीर म्याक्रोसाइटिक एनिमिया + रेटिकुलोसाइट <१% तर WBC र प्लेटलेट सामान्य, उच्च eADA) को उपचार शिशु अवस्थामा प्याक्ड RBC रगत र ~१ वर्षपछि खाने प्रेड्निसोलोन हो।",
    },
    {
        "id": "heme_082",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "hemophagocytic-lymphohistiocytosis-hlh-ferritin-18000-cytopenias-fever-etoposide",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Gurung",
            "age": 29,
            "sex": "Female",
            "voicePitch": 1.06,
            "voiceRate": 0.98,
            "avatarSeed": "adult_female_6",
        },
        "vitals": {
            "temp": "39.6°C",
            "bp": "92/56 mmHg",
            "hr": "126 bpm",
            "allergies": ["None"],
            "history": [
                "29-year-old woman (triggered by acute Epstein-Barr Virus [EBV] infection on a background of SLE) presenting with persistent high spiking fevers (39.6°C) refractory to broad-spectrum antibiotics, progressive hepatosplenomegaly, jaundice, and encephalopathy",
                "Labs fulfill Hemophagocytic Lymphohistiocytosis (HLH-2004) criteria: (1) Persistent fever >38.5°C, (2) Splenomegaly, (3) Bi/pancytopenia (Hemoglobin 7.6 g/dL, ANC 420/uL, platelets 26,000/uL), (4) Marked HYPERTRIGLYCERIDEMIA (540 mg/dL) and HYPOPHOSPHATEMIA/HYPOFIBRINOGENEMIA (fibrinogen 95 mg/dL — paradoxically low ESR!), (5) Astronomically elevated serum Ferritin (24,600 ng/mL!), (6) Elevated soluble CD25 (sIL-2R), low NK-cell cytotoxicity, and bone marrow aspirate showing macrophages engulfing intact erythrocytes, platelets, and leukocytes ('hemophagocytosis') (Secondary Hemophagocytic Lymphohistiocytosis — HLH)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, after an EBV infection with lupus, I have persistent spiking fevers of 39.6°C despite antibiotics, an enlarged liver and spleen, pancytopenia, high triglycerides of 540, low fibrinogen of 95, sky-high ferritin of 24,600 ng/mL, and hemophagocytosis in my bone marrow.",
        "dialogue_ne": "डाक्टर साब, लुपससँगै EBV संक्रमणपछि एन्टिबायोटिकले निको नहुने ३९.६°C उच्च ज्वरो, कलेजो र फियो सुन्निएको, प्यानसाइटोपेनिया, ट्राइग्लिसराइड ५४० उच्च, फाइब्रिनोजेन ९५ कम, फेरिटिन २४,६०० ng/mL अत्यधिक उच्च र बोन म्यारोमा म्याक्रोफेजले रक्तकोष खाएको (हेमोफ्यागोसाइटिक लिम्फोहिसटियोसाइटोसिस — HLH) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Emergent HLH-94 / HLH-2004 Cytokine-Storm Immunochemotherapy: High-dose IV Dexamethasone + IV Etoposide (+/- Cyclosporine / Anakinra IL-1 blocker / Emapalumab anti-IFN-gamma) + Treat underlying EBV/SLE trigger & Antimicrobial prophylaxis",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Immediate inpatient Hematology/ICU initiation of high-dose Dexamethasone + Etoposide (eliminates hyperactivated CD8+ T-cells and macrophages driving fatal IFN-gamma cytokine storm) alongside trigger-directed therapy",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Administer IV Iron Dextran + Oral Ferrous Sulfate 325mg TID",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Continue empiric antibiotics alone and withhold corticosteroids/immunosuppression",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold Dexamethasone + Etoposide and give IV Iron in a hyperferritinemic (24,600 ng/mL) HLH cytokine-storm patient (causes rapid multiorgan failure, DIC hemorrhage & >90% mortality)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Initiating emergent HLH-directed immunochemotherapy—high-dose IV Dexamethasone plus IV Etoposide (which selectively ablates hyperactivated CD8+ T-lymphocytes and macrophages secreting massive Interferon-gamma, TNF-alpha, and IL-6; with Anakinra or Emapalumab as targeted cytokine options)—while treating the underlying EBV/SLE trigger and providing broad antimicrobial prophylaxis saves life in Hemophagocytic Lymphohistiocytosis (HLH).",
            "interactionWarning": "Spot the classic HLH / Macrophage Activation Syndrome (MAS) laboratory paradox on boards: Persistent antibiotic-refractory fever + hepatosplenomegaly + pancytopenia + HIGH Triglycerides + LOW Fibrinogen (causing a paradoxically LOW/dropping ESR despite raging inflammation!) + ASTRONOMICAL Ferritin (>10,000–20,000+ ng/mL) + elevated soluble CD25 (sIL-2R) + bone marrow hemophagocytosis!",
            "wrong": "EBV/lymphoma/SLE + spiking fever + hepatosplenomegaly + pancytopenia + high triglycerides + low fibrinogen + ferritin >10,000 ng/mL (24,600) + bone marrow hemophagocytosis is Hemophagocytic Lymphohistiocytosis (HLH)—treat urgently with High-dose Dexamethasone + Etoposide (+ treat underlying trigger).",
            "dangerous": "Delaying Dexamethasone + Etoposide in HLH allows unchecked IFN-gamma macrophage activation, leading to fatal DIC, hepatic necrosis, and refractory vasodilatory shock.",
        },
        "outcomes_ne": {
            "optimal": "हेमोफ्यागोसाइटिक लिम्फोहिसटियोसाइटोसिस (HLH / म्याक्रोफेज एक्टिभेसन सिन्ड्रोम — EBV/लुपस/लिम्फोमापछि उच्च ज्वरो, कलेजो/फियो सुन्निने, प्यानसाइटोपेनिया, उच्च ट्राइग्लिसराइड, कम फाइब्रिनोजेन, फेरिटिन >१०,०००–२४,६०० अत्यधिक उच्च र बोन म्यारोमा हेमोफ्यागोसाइटोसिस) मा तुरुन्त उच्च मात्राको IV डेक्सामेथासोन + IV इटोपोसाइड (HLH-94 प्रोटोकल) सुरु गरी मूल कारणको उपचार गर्नुपर्छ।",
            "interactionWarning": "फेरिटिन >१०,००० ng/mL अत्यधिक उच्च हुनु र फाइब्रिनोजेन घट्नाले ESR अनौठो रूपमा कम देखिनु HLH को प्रमुख पहिचान हो।",
            "wrong": "IV आइरन दिनु या एन्टिबायोटिक मात्र चलाएर स्टेरोइड/इटोपोसाइड नदिनु प्राणघातक हुन्छ।",
            "dangerous": "HLH साइटोकाइन स्टोर्मको उपचार ढिलो गर्दा बहु-अङ्ग विफलता र DIC भई मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Hemophagocytic Lymphohistiocytosis (HLH / Macrophage Activation Syndrome: defective NK-cell/CD8+ perforin-granzyme cytolysis -> uncontrolled IFN-gamma macrophage activation -> fever, hepatosplenomegaly, pancytopenia, HIGH Triglycerides, LOW Fibrinogen [paradoxically low ESR], ASTRONOMICAL Ferritin [>10,000 ng/mL], high soluble CD25 [sIL-2R], bone marrow hemophagocytosis; triggered by EBV, lymphoma, SLE/sJIA): High-dose Dexamethasone + Etoposide (+ treat underlying trigger)!",
        "pearl_ne": "हेमोफ्यागोसाइटिक लिम्फोहिसटियोसाइटोसिस (HLH — EBV/लुपस/लिम्फोमा: उच्च ज्वरो, कलेजो/फियो सुन्निने, प्यानसाइटोपेनिया, उच्च ट्राइग्लिसराइड, कम फाइब्रिनोजेन, फेरिटिन >१०,००० उच्च र बोन म्यारोमा हेमोफ्यागोसाइटोसिस) को उपचार तुरुन्त उच्च मात्राको डेक्सामेथासोन + इटोपोसाइड हो।",
    },
    {
        "id": "heme_083",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "diffuse-large-b-cell-lymphoma-dlbcl-rapidly-enlarging-node-bcl6-cd20-r-chop",
        "difficulty": "Medium",
        "patient": {
            "name": "Bishnu Prasad Bhandari",
            "age": 62,
            "sex": "Male",
            "voicePitch": 0.92,
            "voiceRate": 0.94,
            "avatarSeed": "senior_male_5",
        },
        "vitals": {
            "temp": "38.2°C",
            "bp": "124/78 mmHg",
            "hr": "92 bpm",
            "allergies": ["None"],
            "history": [
                "62-year-old man presenting with a rapidly enlarging, firm, painless 7 cm right cervical/supraclavicular mass growing over 4 weeks, drenching night sweats, fever (38.2°C), and 7 kg weight loss ('B symptoms')",
                "Excisional lymph node biopsy reveals diffuse effacement of nodal architecture by large atypical lymphoid cells (>2x size of small lymphocytes) with vesicular chromatin and prominent nucleoli, strongly positive for CD19, CD20, CD79a, and BCL6 (Ki-67 80%; negative for t(8;14) MYC or Reed-Sternberg cells), with markedly elevated serum LDH (780 U/L) (Diffuse Large B-Cell Lymphoma — DLBCL, #1 Aggressive Non-Hodgkin Lymphoma)",
                "Normal baseline left ventricular ejection fraction (64%); no drug allergies",
            ],
        },
        "dialogue": "Doctor, I am sixty-two with a rapidly growing 7 cm neck mass over four weeks, drenching night sweats, fevers, weight loss, high LDH of 780, and a lymph node biopsy showing CD20-positive Diffuse Large B-Cell Lymphoma.",
        "dialogue_ne": "डाक्टर साब, ६२ वर्षको मेरो घाँटीमा चार हप्तामै ७ से.मी. को ठूलो नदुख्ने गाँठो बढेको छ, राति पसिना आउने, ज्वरो, तौल घट्ने, LDH ७८० उच्च र बायोप्सीमा CD20-पोजेटिभ डिफ्युज लार्ज बी-सेल लिम्फोमा (DLBCL) पुष्टि भएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Curative Anti-CD20 Chemoimmunotherapy: R-CHOP (Rituximab, Cyclophosphamide, Doxorubicin [Hydroxydaunorubicin], Vincristine [Oncovin], Prednisone — or Pola-R-CHP) + Allopurinol & IV Hydration (TLS prophylaxis) & Hepatitis B screening prior to Rituximab",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Initiate curative R-CHOP chemoimmunotherapy (Rituximab + CHOP — cures ~60–70% of DLBCL patients!) + Tumor Lysis Syndrome prophylaxis & Baseline Echocardiogram / HBV serology screening",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Watchful waiting observation without treatment for 6 months",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Amoxicillin-Clavulanate + Ibuprofen for 6 weeks",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold R-CHOP chemoimmunotherapy in rapidly growing Stage IIB DLBCL or give Rituximab without screening for occult Hepatitis B reactivation (causes fatal lymphoma progression or fulminant HBV liver failure)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Initiating curative R-CHOP chemoimmunotherapy (Rituximab, Cyclophosphamide, Doxorubicin, Vincristine, Prednisone—or Polatuzumab vedotin-R-CHP—which cures ~60–70% of patients with Diffuse Large B-Cell Lymphoma!) after baseline PET-CT staging, Echocardiogram (anthracycline safety), Hepatitis B serology screening (HBsAg and anti-HBc, since Rituximab causes severe HBV reactivation unless Tenofovir/Entecavir prophylaxis is given!), and Tumor Lysis Syndrome prophylaxis (Allopurinol + IV hydration) maximizes cure and safety.",
            "interactionWarning": "Remember the mandatory Pre-Rituximab Safety Checklist: ALWAYS check Hepatitis B surface antigen (HBsAg) AND Hepatitis B core antibody (anti-HBc) before administering Rituximab (anti-CD20)—if either is positive, start Tenofovir or Entecavir antiviral prophylaxis to prevent fatal Hepatitis B reactivation!",
            "wrong": "Older adult + rapidly enlarging nodal/extranodal mass + B symptoms + high LDH + diffuse sheets of large CD20+ B-lymphocytes is Diffuse Large B-Cell Lymphoma (DLBCL)—treat with curative R-CHOP (or Pola-R-CHP) + Allopurinol/Hydration + HBV screening.",
            "dangerous": "Delaying R-CHOP in aggressive DLBCL allows rapid organ/CNS dissemination, and omitting HBV screening before Rituximab risks fulminant hepatic necrosis.",
        },
        "outcomes_ne": {
            "optimal": "डिफ्युज लार्ज बी-सेल लिम्फोमा (DLBCL — सबैभन्दा सामान्य आक्रामक नन-हज्किन्स लिम्फोमा: छिटो बढ्ने ठूलो गाँठो, बी-लक्षण, उच्च LDH र CD20+ ठूला B-लिम्फोसाइट्स) को उपचार R-CHOP केमोइम्युनोथेरापी (रिटुक्सिम्याब, साइक्लोफोस्फामाइड, डोक्सोरुबिसिन, भिन्क्रिस्टिन, प्रेड्निसोन), एलोप्युरिनोल + IV हाइड्रेसन तथा रिटुक्सिम्याबअघि हेपाटाइटिस बी स्क्रिनिङ हो।",
            "interactionWarning": "रिटुक्सिम्याब दिनुअगावै सधैं हेपाटाइटिस बी (HBsAg र anti-HBc) जाँच्नुपर्छ र पोजेटिभ आए टेनोफोभिर/एन्टेकाभिर प्रोफिलेक्सिस सुरु गर्नुपर्छ।",
            "wrong": "निगरानीमा राख्नु या एन्टिबायोटिक दिनु प्राणघातक हुन्छ।",
            "dangerous": "आक्रामक DLBCL मा R-CHOP ढिलो गर्दा रोग छिट्टै फैलिन्छ र मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Diffuse Large B-Cell Lymphoma (DLBCL: #1 aggressive non-Hodgkin lymphoma in adults; de novo or Richter/follicular transformation -> rapidly enlarging nodal or extranodal mass, B symptoms, high LDH, sheets of large CD20+ B-cells): Curative R-CHOP (Rituximab, Cyclophosphamide, Doxorubicin, Vincristine, Prednisone) + Allopurinol/Hydration + Screen HBsAg & anti-HBc before Rituximab!",
        "pearl_ne": "डिफ्युज लार्ज बी-सेल लिम्फोमा (DLBCL — वयस्कको प्रमुख आक्रामक नन-हज्किन्स लिम्फोमा: छिटो बढ्ने ठूलो गाँठो, बी-लक्षण, उच्च LDH र CD20+ ठूला B-कोष) को उपचार R-CHOP केमोइम्युनोथेरापी, एलोप्युरिनोल + हाइड्रेसन तथा रिटुक्सिम्याबअघि हेपाटाइटिस बी स्क्रिनिङ हो।",
    },
]
NEW_CASES += [
    {
        "id": "heme_084",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "adult-t-cell-leukemia-lymphoma-atll-htlv1-flower-cells-hypercalcemia-lytic-bone",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Karki",
            "age": 54,
            "sex": "Male",
            "voicePitch": 0.94,
            "voiceRate": 0.96,
            "avatarSeed": "senior_male_1",
        },
        "vitals": {
            "temp": "37.8°C",
            "bp": "126/78 mmHg",
            "hr": "96 bpm",
            "allergies": ["None"],
            "history": [
                "54-year-old man from an endemic coastal/Caribbean/Japanese region presenting with generalized lymphadenopathy, hepatosplenomegaly, erythematous infiltrated skin plaques/nodules, and constipation/confusion",
                "Labs show marked leukocytosis (WBC 46,000/uL) with pleomorphic CD4+/CD25+ T-lymphocytes exhibiting multilobed cloverleaf nuclei ('Flower Cells') on peripheral blood smear, severe PTHrP-mediated HYPERCALCEMIA (13.4 mg/dL) with osteolytic bone lesions (mimicking Multiple Myeloma, but NO M-spike!), and positive Human T-Lymphotropic Virus Type 1 (HTLV-1) serology/PCR (Adult T-Cell Leukemia/Lymphoma — ATLL)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I have swollen lymph nodes, enlarged liver and spleen, raised skin plaques, high calcium of 13.4 mg/dL with lytic bone lesions, no M-spike, cloverleaf 'flower cells' on blood smear, and positive HTLV-1 antibodies.",
        "dialogue_ne": "डाक्टर साब, मलाई लिम्फ नोड र कलेजो/फियो सुन्निने, छालामा उठेका दाग, M-स्पाइक बिना नै क्याल्सियम १३.४ उच्च र हड्डीमा लाइटीक घाउ, ब्लड स्मेयरमा फूलको पात जस्तो बहु-खण्डीय न्युक्लियस भएका 'फ्लावर सेल्स' (Flower cells) र HTLV-1 एन्टिबडी पोजेटिभ (एडल्ट टी-सेल ल्युकेमिया/लिम्फोमा — ATLL) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Antiretroviral Zidovudine (AZT) + Interferon-alfa (especially for acute leukemic ATLL) and/or Multi-agent Chemotherapy (EPOCH/CHOP +/- Mogamulizumab anti-CCR4) + Aggressive IV Saline + Calcitonin/Zoledronic acid for hypercalcemia & Allogeneic HSCT evaluation",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Emergent hypercalcemia treatment (IV Normal Saline + Calcitonin + Zoledronic acid) combined with HTLV-1-directed Zidovudine/Interferon-alfa and/or combination chemoimmunotherapy + Opportunistic infection (Strongyloides/PCP) prophylaxis",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Hydrochlorothiazide 50mg + Calcium Carbonate tablets",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Reassure that HTLV-1 flower cells with calcium 13.4 mg/dL require no treatment",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Prescribe Hydrochlorothiazide + Calcium supplements and withhold hypercalcemia/ATLL therapy at calcium 13.4 mg/dL (triggers fatal hypercalcemic coma, arrhythmia & opportunistic Strongyloides hyperinfection)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Increase fluid and dietary fiber intake",
                "Do not stop therapy without medical advice",
            ],
        },
        "outcomes": {
            "optimal": "Treating severe hypercalcemia emergently with IV 0.9% Normal Saline plus Calcitonin/Zoledronic acid while initiating HTLV-1-targeted therapy—Zidovudine (AZT) plus Interferon-alfa and/or multi-agent chemotherapy (EPOCH/CHOP +/- Mogamulizumab anti-CCR4 antibody), opportunistic infection prophylaxis (including Ivermectin screening/treatment for Strongyloides stercoralis hyperinfection!), and Allogeneic HSCT evaluation in eligible patients—manages Adult T-Cell Leukemia/Lymphoma (ATLL) optimally.",
            "interactionWarning": "Master the Classic HTLV-1 Adult T-Cell Leukemia/Lymphoma (ATLL) board signature: Endemic Japan / Caribbean / West Africa / South America + CD4+/CD25+ T-cells with multilobed cloverleaf 'Flower Cells' on peripheral smear + Cutaneous plaques + Lymphadenopathy/Hepatosplenomegaly + HYPERCALCEMIA with Lytic Bone Lesions (via viral Tax-induced PTHrP & RANKL)! Also remember: HTLV-1 patients are uniquely prone to Strongyloides stercoralis hyperinfection syndrome when given steroids/chemotherapy!",
            "wrong": "Lymphadenopathy + skin lesions + 'Flower cells' on smear + hypercalcemia + lytic bone lesions + positive HTLV-1 is Adult T-Cell Leukemia/Lymphoma (ATLL)—treat hypercalcemia (Saline + Calcitonin/Zoledronate) + Zidovudine/IFN-alfa and/or Chemoimmunotherapy.",
            "dangerous": "Giving thiazides/calcium or leaving ATLL hypercalcemia untreated leads to fatal hypercalcemic crisis and disseminated opportunistic infections.",
        },
        "outcomes_ne": {
            "optimal": "एडल्ट टी-सेल ल्युकेमिया/लिम्फोमा (ATLL — HTLV-1 भाइरस: लिम्फ नोड/कलेजो/फियो सुन्निने, छालामा दाग, स्मेयरमा 'फ्लावर सेल्स' [Flower cells], र उच्च क्याल्सियम + लाइटीक हड्डी घाउ) मा पहिले हाइपरक्याल्सेमियाको उपचार (IV नर्मल सलाइन + क्याल्सिटोनिन/जोलेड्रोनिक एसिड) गरी जिडोभुडिन (AZT) + इन्टरफेरोन-अल्फा र/वा बहु-औषधि केमोथेरापी (+/- मोगमुलिजुम्याब) तथा स्ट्रङ्गाइलोइड्स प्रोफिलेक्सिस गर्नुपर्छ।",
            "interactionWarning": "HTLV-1 पोजेटिभ बिरामीमा स्टेरोइड वा केमोथेरापी सुरु गर्नुअघि स्ट्रङ्गाइलोइड्स स्टर्कोरालिस (Strongyloides) हाइपरइन्फेक्सन रोक्न आइभरमेक्टिन दिनु आवश्यक हुन्छ।",
            "wrong": "थायाजाइड/क्याल्सियम दिनु या उपचार नगरी छोड्नु प्राणघातक हुन्छ।",
            "dangerous": "थायाजाइड र क्याल्सियम दिँदा क्याल्सियम झन् बढेर मुटुको धड्कन बन्द हुन्छ।",
        },
        "clinicalPearl": "Adult T-Cell Leukemia/Lymphoma (ATLL: caused by HTLV-1 retrovirus [Japan, Caribbean, West Africa, South America] -> viral Tax protein activates NF-kappaB -> CD4+/CD25+ T-cells with multilobed cloverleaf 'Flower Cells' on smear, lymphadenopathy, hepatosplenomegaly, skin plaques, HYPERCALCEMIA + lytic bone lesions [PTHrP/RANKL]): IV Saline + Calcitonin/Zoledronate + Zidovudine (AZT)/IFN-alfa and/or Chemoimmunotherapy (+ Strongyloides screen/Ivermectin)!",
        "pearl_ne": "एडल्ट टी-सेल ल्युकेमिया/लिम्फोमा (ATLL — HTLV-1 भाइरस: लिम्फ नोड/कलेजो/फियो सुन्निने, छालामा दाग, स्मेयरमा बहु-खण्डीय 'फ्लावर सेल्स', उच्च क्याल्सियम र लाइटीक हड्डी घाउ) को उपचार हाइपरक्याल्सेमिया नियन्त्रण (IV सलाइन + जोलेड्रोनिक एसिड) + जिडोभुडिन/इन्टरफेरोन-अल्फा र/वा केमोथेरापी हो।",
    },
    {
        "id": "heme_085",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "mycosis-fungoides-sezary-syndrome-cutaneous-t-cell-lymphoma-pautrier-microabscesses",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Sharma",
            "age": 62,
            "sex": "Female",
            "voicePitch": 0.94,
            "voiceRate": 0.94,
            "avatarSeed": "senior_female_2",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "126/78 mmHg",
            "hr": "78 bpm",
            "allergies": ["None"],
            "history": [
                "62-year-old woman with a 4-year history of pruritic, scaly erythematous patches and infiltrated plaques on sun-protected bathing-trunk skin (initially misdiagnosed as refractory eczema/psoriasis) who now presents with generalized exfoliative erythroderma ('red man'), generalized lymphadenopathy, and palmoplantar hyperkeratosis",
                "Skin biopsy demonstrates epidermotropic atypical CD4+ T-lymphocytes forming intraepidermal collections ('Pautrier microabscesses'), and peripheral blood smear/flow cytometry reveals >1,000/uL circulating CD4+/CD7-/CD26- lymphocytes with hyperconvoluted cerebriform nuclei ('Sézary cells') (Cutaneous T-Cell Lymphoma — Mycosis Fungoides / Sézary Syndrome)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, after years of itchy scaly patches on my hips and torso that failed eczema creams, my entire skin turned red and scaly with swollen lymph nodes, Pautrier microabscesses on skin biopsy, and cerebriform Sézary cells in my blood.",
        "dialogue_ne": "डाक्टर साब, वर्षौंसम्म एक्जिमाको मल्हमले निको नहुने चिलाउने कत्लादार दागपछि अहिले मेरो पूरै छाला रातो भएर पाप्रा निस्किने (इरिथ्रोडर्मा), लिम्फ नोड सुन्निने, छालाको बायोप्सीमा 'पोट्रियर माइक्रोएब्सेस' र रगतको स्मेयरमा सेरिब्रिफर्म 'सेजारी कोष' (माइकोसिस फङ्गोइड्स / सेजारी सिन्ड्रोम) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Extracorporeal Photopheresis (ECP) + Systemic Biologic/Targeted Therapy (Oral Bexarotene retinoid, Mogamulizumab [anti-CCR4], Brentuximab vedotin [if CD30+], or Romidepsin) + Skin-directed Topical Corticosteroids / Narrowband UVB phototherapy",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Multidisciplinary Cutaneous Lymphoma management: Extracorporeal photopheresis and targeted biologic/retinoid therapy (Mogamulizumab/Bexarotene) alongside skin-directed topical steroids/phototherapy (reserve cytotoxic chemo for refractory visceral disease)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Fluconazole + Terbinafine antifungal pills for 6 months for 'fungal ringworm'",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Ibuprofen 800mg TID + Aspirin 325mg daily",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Treat Sézary Syndrome erythroderma with antifungal pills alone while withholding Hematology/Dermatology photopheresis and targeted therapy (causes fatal Staphylococcus aureus erythrodermic sepsis & nodal progression)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Apply thinly to affected areas only",
            ],
        },
        "outcomes": {
            "optimal": "Initiating Extracorporeal Photopheresis (ECP—leukapheresis exposing malignant circulating CD4+ Sézary T-cells to 8-methoxypsoralen + UVA light to induce immunogenic apoptosis!) combined with systemic targeted therapy (Mogamulizumab anti-CCR4, Oral Bexarotene, or Brentuximab vedotin) and skin-directed topical corticosteroids/emollients treats Sézary Syndrome / Mycosis Fungoides while avoiding severe chemotherapy-induced immunosuppression.",
            "interactionWarning": "Despite its historical name ('Mycosis Fungoides' because early tumors looked like mushrooms), it is a Cutaneous CD4+ Helper T-Cell Lymphoma—NOT a fungal infection! Memorize the two histologic buzzwords: (1) Skin biopsy = epidermotropic atypical CD4+ T-cells forming intraepidermal 'Pautrier microabscesses'; (2) Peripheral blood leukemic phase (Sézary Syndrome: erythroderma + lymphadenopathy + leukemic circulating T-cells) = 'Sézary cells' with brain-like cerebriform nuclei!",
            "wrong": "Chronic itchy patches/plaques -> generalized erythroderma + lymphadenopathy + epidermal 'Pautrier microabscesses' + blood cerebriform 'Sézary cells' (CD4+/CD7-/CD26-) is Mycosis Fungoides / Sézary Syndrome—treat with Extracorporeal Photopheresis + Targeted Therapy (Mogamulizumab/Bexarotene) + Skin-directed therapy.",
            "dangerous": "Misdiagnosing Mycosis Fungoides as a fungal infection and omitting lymphoma care leads to fatal erythrodermic bacterial sepsis and visceral T-cell dissemination.",
        },
        "outcomes_ne": {
            "optimal": "माइकोसिस फङ्गोइड्स / सेजारी सिन्ड्रोम (क्युटेनियस CD4+ टी-सेल लिम्फोमा: वर्षौंसम्म एक्जिमा जस्तो दागपछि पूरै छाला रातो हुने इरिथ्रोडर्मा, लिम्फ नोड सुन्निने, छालाको बायोप्सीमा 'पोट्रियर माइक्रोएब्सेस' र रगतमा सेरिब्रिफर्म 'सेजारी कोष') को उपचार एक्स्ट्राकर्पोरियल फोटोफेरेसिस (ECP), लक्षित औषधि (मोगामुलिजुम्याब/बेक्सारोटिन) र छालामा लगाउने स्टेरोइड हो (यो ढुसी/फङ्गल संक्रमण होइन)।",
            "interactionWarning": "नाम 'माइकोसिस फङ्गोइड्स' भए पनि यो ढुसी संक्रमण नभई CD4+ टी-सेल लिम्फोमा हो।",
            "wrong": "फङ्गल संक्रमण ठानेर फ्लुकोनाजोल दिनु गलत हो।",
            "dangerous": "इरिथ्रोडर्मिक सेजारी सिन्ड्रोमको उपचार नगर्दा घातक स्ट्याफाइलोकोकल सेप्सिस हुन्छ।",
        },
        "clinicalPearl": "Mycosis Fungoides / Sézary Syndrome (Cutaneous CD4+ T-Cell Lymphoma — NOT a fungus! -> chronic pruritic patches/plaques on sun-protected skin -> generalized erythroderma + lymphadenopathy + circulating leukemic T-cells [Sézary Syndrome]; biopsy: intraepidermal 'Pautrier microabscesses'; smear: 'Sézary cells' with cerebriform nuclei): Extracorporeal Photopheresis + Targeted Therapy (Mogamulizumab/Bexarotene) + Skin-directed therapy!",
        "pearl_ne": "माइकोसिस फङ्गोइड्स / सेजारी सिन्ड्रोम (क्युटेनियस CD4+ टी-सेल लिम्फोमा: इरिथ्रोडर्मा, लिम्फ नोड सुन्निने, छालाको बायोप्सीमा 'पोट्रियर माइक्रोएब्सेस' र रगतमा सेरिब्रिफर्म 'सेजारी कोष') को उपचार एक्स्ट्राकर्पोरियल फोटोफेरेसिस (ECP), लक्षित औषधि (मोगामुलिजुम्याब/बेक्सारोटिन) र छालामा लगाउने स्टेरोइड हो।",
    },
    {
        "id": "heme_086",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "polycythemia-vera-budd-chiari-syndrome-hepatic-vein-thrombosis-jak2-anticoagulation",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Poudel",
            "age": 39,
            "sex": "Female",
            "voicePitch": 1.04,
            "voiceRate": 0.98,
            "avatarSeed": "adult_female_7",
        },
        "vitals": {
            "temp": "36.9°C",
            "bp": "124/78 mmHg",
            "hr": "98 bpm",
            "allergies": ["None"],
            "history": [
                "39-year-old woman presenting with subacute right upper quadrant abdominal pain, painful hepatomegaly, and new-onset ascites, with an absent hepatojugular reflux",
                "Doppler hepatic ultrasonography and contrast CT confirm acute hepatic vein thrombosis (Budd-Chiari Syndrome) with caudate lobe hypertrophy (caudate lobe drains directly into the IVC!), and workup reveals an underlying JAK2 V617F-positive myeloproliferative neoplasm (masked Polycythemia Vera with Hemoglobin 15.8 g/dL due to hemodilution/splenomegaly)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I developed right upper belly pain, an enlarged tender liver, and abdominal fluid buildup, and Doppler ultrasound confirmed hepatic vein thrombosis (Budd-Chiari syndrome) caused by an underlying JAK2 V617F mutation.",
        "dialogue_ne": "डाक्टर साब, मलाई पेटको दायाँ माथिल्लो भाग दुख्ने, कलेजो सुन्निएर दुख्ने र पेटमा पानी जम्ने (एसाइटिस) समस्या भएको छ, अनि डप्लर अल्ट्रासाउन्डमा कलेजोको नसामा रगत जमेको (बड-कियारी सिन्ड्रोम) र रगत जाँचमा JAK2 V617F उत्परिवर्तन पुष्टि भएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Immediate Therapeutic Anticoagulation (Low-Molecular-Weight Heparin bridged to lifelong Warfarin) + Cytoreductive Therapy (Oral Hydroxyurea or Peginterferon alfa) for JAK2 V617F myeloproliferative neoplasm + Interventional Radiology TIPS / angioplasty if refractory",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Start therapeutic Enoxaparin bridged to chronic Warfarin anticoagulation + Hydroxyurea cytoreduction to control the JAK2 V617F prothrombotic driver (with TIPS portosystemic shunt if portal hypertension/liver congestion progresses)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Ibuprofen 800mg TID + Aspirin 325mg without therapeutic anticoagulation",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate surgical splenectomy without anticoagulation",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold therapeutic anticoagulation and give NSAIDs in a JAK2-positive Budd-Chiari hepatic vein thrombosis patient (causes fulminant congestive hepatic necrosis, variceal rupture & liver failure)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Twice daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Avoid NSAIDs/Aspirin",
            ],
        },
        "outcomes": {
            "optimal": "Starting immediate therapeutic anticoagulation (Low-Molecular-Weight Heparin bridged to lifelong Warfarin) alongside cytoreductive therapy (Hydroxyurea or Peginterferon alfa) for the underlying JAK2 V617F myeloproliferative neoplasm—and escalating to hepatic vein angioplasty/stenting or Transjugular Intrahepatic Portosystemic Shunt (TIPS) if hepatic congestion progresses—prevents fulminant liver failure in Budd-Chiari Syndrome.",
            "interactionWarning": "Universal Hematology-Hepatology board rule: Up to 40–50% of non-cirrhotic splanchnic vein thromboses (Budd-Chiari hepatic vein thrombosis, portal vein thrombosis, or mesenteric vein thrombosis) are caused by an occult JAK2 V617F myeloproliferative neoplasm (Polycythemia Vera / Essential Thrombocythemia) or Paroxysmal Nocturnal Hemoglobinuria (PNH)—ALWAYS order JAK2 V617F mutation testing and CD55/CD59 flow cytometry in every patient with Budd-Chiari Syndrome!",
            "wrong": "RUQ pain + painful hepatomegaly + ascites + absent hepatojugular reflux + hepatic vein occlusion on Doppler + JAK2 V617F is Budd-Chiari Syndrome secondary to Myeloproliferative Neoplasm—treat with Immediate Therapeutic Anticoagulation (LMWH -> Warfarin) + Cytoreductive Therapy (Hydroxyurea) (+/- TIPS).",
            "dangerous": "Omitting anticoagulation or giving NSAIDs leads to complete inferior vena cava/hepatic vein occlusion, acute liver failure, and gastrointestinal hemorrhage.",
        },
        "outcomes_ne": {
            "optimal": "बड-कियारी सिन्ड्रोम (हेपाटिक भेन थ्रम्बोसिस: दायाँ पेट दुखाइ, दुख्ने ठूलो कलेजो, पेटमा पानी/एसाइटिस र JAK2 V617F माइलोप्रोलिफेरेटिभ नियोप्लाज्म) मा तुरुन्त थेराप्युटिक एन्टिकोएगुलेसन (इनोक्सापारिनसँगै जीवनभर वार्फारिन) र JAK2 नियन्त्रणका लागि हाइड्रोक्सीयुरिया (वा पेगइन्टरफेरोन अल्फा) सुरु गर्नुपर्छ (सुधार नभए TIPS स्टेन्ट गरिन्छ)।",
            "interactionWarning": "बड-कियारी सिन्ड्रोम वा पोर्टल भेन थ्रम्बोसिस देखिएका हरेक बिरामीमा अनिवार्य रूपमा JAK2 V617F उत्परिवर्तन र PNH (CD55/CD59) जाँच्नुपर्छ।",
            "wrong": "एन्टिकोएगुलेसन नदिई NSAIDs दिनु या स्प्लेनेक्टोमी गर्नु प्राणघातक हुन्छ।",
            "dangerous": "एन्टिकोएगुलेसन नदिँदा कलेजोमा रगत जमेर एक्युट लिभर फेलियर र मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Budd-Chiari Syndrome (Hepatic Vein Thrombosis: RUQ pain, tender hepatomegaly, ascites, caudate lobe hypertrophy, absent hepatojugular reflux -> Doppler US; #1 underlying cause = JAK2 V617F Myeloproliferative Neoplasm [Polycythemia Vera/ET], followed by PNH [CD55/CD59], APS, Factor V Leiden, OCPs): Immediate Therapeutic Anticoagulation (LMWH -> lifelong Warfarin) + Cytoreductive Hydroxyurea (+/- TIPS)!",
        "pearl_ne": "बड-कियारी सिन्ड्रोम (कलेजोको नसा थ्रम्बोसिस: दायाँ पेट दुखाइ, ठूलो दुख्ने कलेजो, एसाइटिस; प्रमुख कारण JAK2 V617F माइलोप्रोलिफेरेटिभ नियोप्लाज्म वा PNH) को उपचार तुरुन्त थेराप्युटिक एन्टिकोएगुलेसन (LMWH -> जीवनभर वार्फारिन) र हाइड्रोक्सीयुरिया (+/- TIPS) हो।",
    },
    {
        "id": "heme_087",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "chronic-myelomonocytic-leukemia-cmml-persistent-monocytosis-dysplasia-azacitidine",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Bhandari",
            "age": 71,
            "sex": "Male",
            "voicePitch": 0.9,
            "voiceRate": 0.92,
            "avatarSeed": "senior_male_2",
        },
        "vitals": {
            "temp": "37.6°C",
            "bp": "126/78 mmHg",
            "hr": "84 bpm",
            "allergies": ["None"],
            "history": [
                "71-year-old man presenting with 4 months of fatigue, night sweats, weight loss, and splenomegaly",
                "Labs show persistent marked peripheral blood MONOCYTOSIS (WBC 24,500/uL with 28% monocytes -> absolute monocyte count 6,860/uL; >1,000/uL for >3 months), mild anemia (Hb 9.6 g/dL), thrombocytopenia (platelets 78,000/uL), bone marrow dysplasia with 9% blasts (<20% AML threshold), and NEGATIVE BCR-ABL1 t(9;22) and negative PDGFRA/PDGFRB rearrangements (Chronic Myelomonocytic Leukemia — CMML, MDS/MPN Overlap Neoplasm)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I am seventy-one with fatigue, night sweats, an enlarged spleen, white blood cells of 24,500 with persistent high monocytes of 6,860/uL, mild anemia and low platelets, bone marrow dysplasia with 9% blasts, and negative BCR-ABL1.",
        "dialogue_ne": "डाक्टर साब, ७१ वर्षको मलाई चार महिनादेखि थकान, राति पसिना आउने, फियो बढेको, सेतो रक्तकोष २४,५०० भई मोनोसाइट ६,८६०/uL लगातार उच्च, हल्का एनिमिया र प्लेटलेट कम, बोन म्यारोमा डिस्प्लासियासहित ९% ब्लास्ट्स र BCR-ABL1 नेगेटिभ (क्रोनिक माइलोमोनोसाइटिक ल्युकेमिया — CMML) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Hypomethylating Agent therapy (Azacitidine or Decitabine — for symptomatic/dysplastic CMML with marrow blasts or cytopenias; Hydroxyurea if purely proliferative leukocytosis) + Supportive transfusions & Allogeneic HSCT evaluation if fit",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Hematology MDS/MPN overlap management: Initiate Azacitidine or Decitabine hypomethylating therapy (delays AML progression and improves cytopenias in higher-risk CMML) + Supportive care",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Imatinib monotherapy despite negative BCR-ABL1 and negative PDGFRB",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Ibuprofen 800mg TID + Aspirin 325mg daily",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Prescribe Aspirin + Ibuprofen at platelets 78,000/uL without Hematology hypomethylating or cytoreductive therapy in symptomatic CMML (causes mucosal bleeding & unchecked progression to secondary AML)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Avoid NSAIDs/Aspirin",
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
            ],
        },
        "outcomes": {
            "optimal": "Initiating a DNA Hypomethylating Agent (Azacitidine or Decitabine—standard of care for dysplastic/cytopenic CMML with elevated blasts, whereas Hydroxyurea is used for predominantly proliferative leukocytosis without severe cytopenias) alongside supportive transfusions and Allogeneic HSCT evaluation in fit patients controls Chronic Myelomonocytic Leukemia (CMML).",
            "interactionWarning": "Keep the Chronic Myelomonocytic Leukemia (CMML) diagnostic criteria crisp: Classic MDS/MPN overlap neoplasm in older adults (~70 yr) defined by persistent absolute MONOCYTOSIS (>500–1,000/uL and >=10% of WBC for >3 months) + bone marrow dysplasia + <20% blasts + NEGATIVE BCR-ABL1 (excluding CML) and negative PDGFRA/PDGFRB (often SRSF2, TET2, ASXL1, or RAS mutated)!",
            "wrong": "Older adult + splenomegaly + B symptoms + persistent absolute monocytosis + marrow dysplasia with <20% blasts + negative BCR-ABL1 is Chronic Myelomonocytic Leukemia (CMML)—treat with Hypomethylating Agent (Azacitidine/Decitabine) (+/- Hydroxyurea).",
            "dangerous": "Giving NSAIDs/Aspirin or neglecting hematology care leads to bleeding complications and progression to acute myeloid leukemia.",
        },
        "outcomes_ne": {
            "optimal": "क्रोनिक माइलोमोनोसाइटिक ल्युकेमिया (CMML — MDS/MPN ओभरल्याप रोग: वृद्ध उमेरमा लगातार उच्च मोनोसाइटोसिस, फियो सुन्निने, बोन म्यारो डिस्प्लासियासहित <२०% ब्लास्ट्स र BCR-ABL1 नेगेटिभ) मा हाइपोमिथाइलेटिङ एजेन्ट (एजासिटिडिन वा डेसिटाबिन — वा उच्च सेतो रक्तकोष घटाउन हाइड्रोक्सीयुरिया) र रगत सपोर्ट दिनुपर्छ।",
            "interactionWarning": "CML मा BCR-ABL1 पोजेटिभ र बेसोफिलिया हुन्छ भने CMML मा BCR-ABL1 नेगेटिभ हुन्छ र लगातार उच्च मोनोसाइटोसिस देखिन्छ।",
            "wrong": "BCR-ABL1 नेगेटिभ हुँदा इमाटिनिब दिनु या NSAIDs/एस्पिरिन दिनु गलत हो।",
            "dangerous": "NSAIDs र एस्पिरिन दिँदा रक्तस्राव बढ्छ र उपचार नपाउँदा रोग AML मा परिणत हुन्छ।",
        },
        "clinicalPearl": "Chronic Myelomonocytic Leukemia (CMML: MDS/MPN overlap neoplasm in older adults -> persistent absolute MONOCYTOSIS + splenomegaly + B symptoms + marrow dysplasia with <20% blasts + NEGATIVE BCR-ABL1 & negative PDGFRB; TET2/SRSF2/ASXL1 mutations): Hypomethylating Agent (Azacitidine/Decitabine) or Hydroxyurea + Supportive care (Allogeneic HSCT is only cure)!",
        "pearl_ne": "क्रोनिक माइलोमोनोसाइटिक ल्युकेमिया (CMML — MDS/MPN ओभरल्याप: लगातार उच्च मोनोसाइटोसिस, फियो सुन्निने, बोन म्यारो डिस्प्लासिया <२०% ब्लास्ट्स र BCR-ABL1 नेगेटिभ) को उपचार हाइपोमिथाइलेटिङ एजेन्ट (एजासिटिडिन/डेसिटाबिन) वा हाइड्रोक्सीयुरिया हो।",
    },
]
NEW_CASES += [
    {
        "id": "heme_088",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "hypereosinophilic-syndrome-pdgfra-fip1l1-eosinophilia-endomyocardial-fibrosis-imatinib",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Sharma",
            "age": 41,
            "sex": "Male",
            "voicePitch": 0.96,
            "voiceRate": 0.98,
            "avatarSeed": "adult_male_5",
        },
        "vitals": {
            "temp": "37.2°C",
            "bp": "124/78 mmHg",
            "hr": "92 bpm",
            "allergies": ["None"],
            "history": [
                "41-year-old man presenting with 6 months of progressive exertional dyspnea, orthopnea, pruritic erythematous skin papules, and peripheral neuropathy, with negative stool ova/parasites, negative Strongyloides/Toxocara serologies, and no atopic allergies or drug reaction",
                "Labs show persistent marked hypereosinophilia (WBC 28,400/uL with 62% mature eosinophils -> absolute eosinophil count 17,600/uL; >1,500/uL for >6 months), elevated serum troponin and vitamin B12, Echocardiogram showing restrictive cardiomyopathy with endomyocardial thickening/mural thrombus (Löffler endomyocarditis), and FISH confirming cryptic 4q12 deletion creating the FIP1L1-PDGFRA fusion tyrosine kinase (Myeloid/Lymphoid Neoplasm with FIP1L1-PDGFRA Rearrangement)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I have severe persistent high eosinophils of 17,600/uL with negative parasite tests, restrictive heart failure from endomyocardial fibrosis on echocardiogram, and a positive FIP1L1-PDGFRA gene fusion.",
        "dialogue_ne": "डाक्टर साब, परजीवी जाँच नेगेटिभ हुँदाहुँदै मेरो रगतमा इओसिनोफिल १७,६००/uL अत्यधिक उच्च छ, इकोकार्डियोग्राममा इन्डोमायोकार्डियल फाइब्रोसिसका कारण हार्ट फेलियर र आनुवंशिक जाँचमा FIP1L1-PDGFRA जिन फ्युजन (हाइपरइओसिनोफिलिक सिन्ड्रोम) पुष्टि भएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Oral Imatinib Mesylate (100mg once daily — induces rapid, complete molecular remission in >95% of FIP1L1-PDGFRA-positive hypereosinophilic neoplasms!) + Short-course Oral Prednisolone during the first 1–2 weeks to prevent acute eosinophil-degranulation myocarditis",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Initiate targeted tyrosine kinase inhibitor therapy with low-dose Imatinib (directly inhibits constitutively active FIP1L1-PDGFRA fusion kinase) + Brief concomitant systemic corticosteroid cover to protect inflamed myocardium",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Albendazole + Cetirizine antihistamine alone without Imatinib or corticosteroids",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate surgical splenectomy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold Imatinib and corticosteroids in FIP1L1-PDGFRA Hypereosinophilic Syndrome with Löffler endomyocarditis (leads to irreversible restrictive endomyocardial fibrosis, mural thromboembolism & fatal heart failure)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "With or after food",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Starting low-dose Oral Imatinib (100 mg once daily—which inhibits the constitutively active FIP1L1-PDGFRA tyrosine kinase with 100-fold greater potency than BCR-ABL1, achieving rapid complete hematologic and molecular remission in >95% of patients!) alongside a brief 1–2 week course of Oral Prednisolone when cardiac troponin/echocardiogram indicates active endomyocarditis prevents irreversible Löffler endomyocardial fibrosis.",
            "interactionWarning": "Always exclude secondary reactive eosinophilia FIRST using the 'NAACP' mnemonic (Neoplasm [Hodgkin lymphoma/adenocarcinoma], Allergy/Asthma/ABPA, Addison's disease, Collagen vascular disease [EGPA], Parasites [Strongyloides, Toxocara, Trichinella])—and once clonal FIP1L1-PDGFRA Hypereosinophilic Syndrome is identified, remember it is exquisitely sensitive to LOW-DOSE Imatinib!",
            "wrong": "Persistent AEC >1,500/uL + negative parasite/allergy workup + restrictive Löffler endomyocarditis + FIP1L1-PDGFRA fusion is Clonal Hypereosinophilic Syndrome—treat with Low-dose Imatinib (+ short-course Prednisolone for cardiac involvement).",
            "dangerous": "Leaving FIP1L1-PDGFRA hypereosinophilia untreated allows eosinophil major basic protein and cationic protein to cause irreversible endomyocardial fibrosis and intracardiac mural thrombi.",
        },
        "outcomes_ne": {
            "optimal": "FIP1L1-PDGFRA पोजेटिभ हाइपरइओसिनोफिलिक सिन्ड्रोम (परजीवी/एलर्जी नेगेटिभ हुँदाहुँदै इओसिनोफिल >१,५०० उच्च, इकोमा लोफ्लर इन्डोमायोकार्डियल फाइब्रोसिस र FIP1L1-PDGFRA जिन फ्युजन) को सटीक उपचार कम मात्राको खाने इमाटिनिब (१०० मि.ग्रा. दैनिक) र मुटुमा सूजन भए सुरुको १–२ हप्ता प्रेड्निसोलोन हो।",
            "interactionWarning": "पहिले परजीवी (स्ट्रोङ्गाइलोइड्स/टोक्सोकारा) र एलर्जी/EGPA हटाउनुपर्छ; FIP1L1-PDGFRA पोजेटिभ भएमा कम मात्राको इमाटिनिबले >९५% बिरामीमा पूर्ण निको पार्छ।",
            "wrong": "अल्बेन्डाजोल र सिटिरिजिन मात्र दिनु या स्प्लेनेक्टोमी गर्नु गलत हो।",
            "dangerous": "इमाटिनिब नदिँदा इओसिनोफिल प्रोटिनले मुटुको भित्री तह कडा (Endomyocardial fibrosis) बनाएर घातक हार्ट फेलियर गराउँछ।",
        },
        "clinicalPearl": "Clonal Hypereosinophilic Syndrome with FIP1L1-PDGFRA Fusion (exclude reactive 'NAACP' causes [Neoplasm, Allergy, Addison's, Collagen vascular EGPA, Parasites] -> persistent AEC >1,500/uL + eosinophil cationic protein tissue damage -> Löffler endomyocardial fibrosis/restrictive cardiomyopathy, neuropathy, skin rash + FIP1L1-PDGFRA 4q12 deletion): Low-dose Oral Imatinib (100 mg/day) + brief Prednisolone cover if myocarditis!",
        "pearl_ne": "FIP1L1-PDGFRA हाइपरइओसिनोफिलिक सिन्ड्रोम (परजीवी/एलर्जी नेगेटिभ हुँदाहुँदै AEC >१,५०० उच्च, लोफ्लर इन्डोमायोकार्डियल फाइब्रोसिस र FIP1L1-PDGFRA फ्युजन) को सटीक उपचार कम मात्राको खाने इमाटिनिब (१०० मि.ग्रा./दिन) र मुटुमा सूजन भए छोटो अवधिको प्रेड्निसोलोन हो।",
    },
    {
        "id": "heme_089",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "langerhans-cell-histiocytosis-lch-braf-v600e-lytic-skull-lesions-birbeck-granules",
        "difficulty": "Hard",
        "patient": {
            "name": "Aarav Prasad Thapa",
            "age": 4,
            "sex": "Male",
            "voicePitch": 1.24,
            "voiceRate": 1.04,
            "avatarSeed": "young_male_1",
        },
        "vitals": {
            "temp": "37.6°C",
            "bp": "96/60 mmHg",
            "hr": "116 bpm",
            "allergies": ["None"],
            "history": [
                "4-year-old boy presenting with a tender scalp swelling over a 'punched-out' lytic calvarial skull lesion, refractory seborrheic-like scaly scalp/groin rash, chronic otitis media/mastoiditis, and excessive thirst/polyuria (central arginine vasopressin deficiency / diabetes insipidus from pituitary stalk infiltration)",
                "Bone/skin biopsy reveals clonal Langerhans-type histiocytes with coffee-bean grooved nuclei positive for CD1a, Langerin (CD207), and S100, electron microscopy showing tennis-racket-shaped 'Birbeck granules', and BRAF V600E mutation (Multisystem Langerhans Cell Histiocytosis — LCH)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, our four-year-old son has a punched-out skull bone lesion, chronic ear drainage, scaly scalp rash, excessive thirst and urination, and a biopsy showing CD1a-positive, Langerin-positive cells with tennis-racket Birbeck granules and BRAF V600E.",
        "dialogue_ne": "डाक्टर साब, ४ वर्षको हाम्रो छोराको टाउकोको हड्डीमा प्वाल परेको घाउ, कान पाकिरहने, छालामा कत्लादार दाग, अत्यधिक तिर्खा र पिसाब लाग्ने तथा बायोप्सीमा CD1a र ल्याङ्गरिन पोजेटिभ, टेनिस-र्‍याकेट जस्ता 'बिर्बेक ग्रान्युल्स' र BRAF V600E उत्परिवर्तन (ल्याङ्गरह्यान्स सेल हिस्टियोसाइटोसिस — LCH) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Pediatric Hematology/Oncology Systemic Chemotherapy (IV Vinblastine + Oral Prednisolone +/- Cytarabine or BRAF inhibitor Vemurafenib/Dabrafenib if refractory) + Desmopressin (DDAVP) for central diabetes insipidus",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Initiate systemic LCH induction chemotherapy (Vinblastine + Prednisolone) for multisystem Langerhans Cell Histiocytosis + Desmopressin replacement for pituitary-stalk arginine vasopressin deficiency",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Ketoconazole shampoo + Amoxicillin ear drops alone and discharge without oncology therapy",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate surgical splenectomy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Treat multisystem BRAF-mutated LCH with topical shampoo/ear drops alone while withholding Vinblastine/Prednisolone and Desmopressin (causes progressive liver/marrow risk-organ failure & severe hypernatremic dehydration)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Initiating systemic pediatric LCH chemotherapy (IV Vinblastine plus Oral Prednisolone—with Cytarabine or targeted BRAF/MEK inhibitors [Vemurafenib/Dabrafenib] for refractory/risk-organ disease) together with Desmopressin (DDAVP) for pituitary-stalk central arginine vasopressin deficiency (diabetes insipidus) controls Multisystem Langerhans Cell Histiocytosis safely.",
            "interactionWarning": "Memorize the classic Langerhans Cell Histiocytosis (LCH) board triad: (1) Clinical: Child with 'punched-out' lytic skull/bone lesions + seborrheic/eczematous scalp/skin rash + chronic otitis media + central diabetes insipidus (pituitary stalk); (2) Pathology: CD1a+, Langerin (CD207)+, S100+ histiocytes with coffee-bean grooved nuclei and tennis-racket 'Birbeck granules' on electron microscopy; (3) Genetics: ~50–60% BRAF V600E activating mutation!",
            "wrong": "Child + lytic skull lesion + refractory scalp rash + otitis media + central diabetes insipidus + CD1a+/Langerin+/S100+ + tennis-racket Birbeck granules + BRAF V600E is Langerhans Cell Histiocytosis (LCH)—treat with Vinblastine + Prednisolone + Desmopressin.",
            "dangerous": "Treating multisystem LCH as simple seborrhea/otitis allows bone marrow, liver, and lung risk-organ infiltration and life-threatening hypernatremic dehydration.",
        },
        "outcomes_ne": {
            "optimal": "ल्याङ्गरह्यान्स सेल हिस्टियोसाइटोसिस (LCH — बच्चामा टाउकोको हड्डीमा लाइटीक घाउ, कत्लादार छालाको दाग, कान पाक्ने, सेन्ट्रल डायबिटिज इन्सिपिडस र बायोप्सीमा CD1a+, ल्याङ्गरिन+, S100+, टेनिस-र्‍याकेट 'बिर्बेक ग्रान्युल्स' तथा BRAF V600E) मा प्रणालीगत केमोथेरापी (IV भिनब्लास्टिन + प्रेड्निसोलोन +/- भेमुराफेनिब) र डायबिटिज इन्सिपिडसका लागि डेस्मोप्रेसिन (DDAVP) दिनुपर्छ।",
            "interactionWarning": "टेनिस-र्‍याकेट आकारका बिर्बेक ग्रान्युल्स र CD1a/ल्याङ्गरिन पोजेटिभ हुनु LCH को प्रमुख पहिचान हो।",
            "wrong": "सेबोरिया स्याम्पु वा कानको थोपा मात्र दिनु गलत हो।",
            "dangerous": "मल्टिसिस्टम LCH को उपचार नगर्दा कलेजो, बोन म्यारो र फोक्सोमा फैलिएर गम्भीर हाइपरन्याट्रेमिया र मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Langerhans Cell Histiocytosis (LCH: clonal MAPK-pathway myeloid dendritic neoplasm; ~55% BRAF V600E -> child with lytic skull/bone lesions, seborrheic scalp/groin rash, chronic otitis media, central diabetes insipidus; pathology: CD1a+, Langerin [CD207]+, S100+, coffee-bean nuclei, tennis-racket 'Birbeck granules'): Systemic Vinblastine + Prednisolone (+/- BRAF inhibitor) + Desmopressin for diabetes insipidus!",
        "pearl_ne": "ल्याङ्गरह्यान्स सेल हिस्टियोसाइटोसिस (LCH — BRAF V600E: बच्चामा खप्परमा लाइटीक घाउ, छालाको दाग, कान पाक्ने, सेन्ट्रल डायबिटिज इन्सिपिडस, CD1a+/ल्याङ्गरिन+/S100+ र टेनिस-र्‍याकेट 'बिर्बेक ग्रान्युल्स') को उपचार भिनब्लास्टिन + प्रेड्निसोलोन र डायबिटिज इन्सिपिडसका लागि डेस्मोप्रेसिन हो।",
    },
    {
        "id": "heme_090",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "castleman-disease-multicentric-hhv8-il6-onion-skin-siltuximab-rituximab",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Bhandari",
            "age": 48,
            "sex": "Male",
            "voicePitch": 0.94,
            "voiceRate": 0.96,
            "avatarSeed": "adult_male_1",
        },
        "vitals": {
            "temp": "38.6°C",
            "bp": "106/66 mmHg",
            "hr": "108 bpm",
            "allergies": ["None"],
            "history": [
                "48-year-old HIV-negative man presenting with 2 months of high fevers (38.6°C), drenching night sweats, 8 kg weight loss, diffuse generalized lymphadenopathy, hepatosplenomegaly, generalized anasarca/pleural effusions, and severe anemia",
                "Labs show marked systemic inflammation driven by Interleukin-6 (IL-6) excess: elevated CRP (14.2 mg/dL), ESR (96 mm/hr), hypoalbuminemia (2.2 g/dL), polyclonal hypergammaglobulinemia, thrombocytosis, and excisional lymph node biopsy showing regressed germinal centers surrounded by concentric 'onion-skin' mantle-zone lymphocytes traversed by hyalinized penetrating vessels ('lollipop' sign) (Idiopathic Multicentric Castleman Disease — iMCD)",
                "HIV and HHV-8 negative; no drug allergies",
            ],
        },
        "dialogue": "Doctor, I have high fevers, night sweats, weight loss, swollen lymph nodes everywhere, enlarged liver and spleen, fluid retention, very high CRP and IL-6, low albumin, and a lymph node biopsy showing concentric 'onion-skin' lymphocytes with a lollipop appearance.",
        "dialogue_ne": "डाक्टर साब, मलाई दुई महिनादेखि उच्च ज्वरो, राति पसिना आउने, तौल घट्ने, शरीरभरि लिम्फ नोड र कलेजो/फियो सुन्निने, शरीर सुन्निने (एनासार्का), अत्यधिक उच्च CRP/IL-6, कम एल्बुमिन र लिम्फ नोड बायोप्सीमा 'प्याजको बोक्रा' जस्ता कोष र 'ललिपप' चिन्ह (मल्टिसेन्ट्रिक क्यासलम्यान डिजिज) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Anti-Interleukin-6 Monoclonal Antibody therapy FIRST-LINE (IV Siltuximab — directly neutralizes IL-6 driving systemic inflammation; or Tocilizumab IL-6 receptor blocker) +/- Systemic Glucocorticoids (Rituximab + Etoposide if HHV-8/HIV-associated)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Target the central Interleukin-6 cytokine driver with Siltuximab (anti-IL-6) or Tocilizumab (anti-IL-6R) plus initial corticosteroid support in Idiopathic Multicentric Castleman Disease (unicentric Castleman is cured by surgical excision)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Amoxicillin + Ibuprofen 800mg TID and discharge home",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Perform immediate surgical splenectomy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Discharge home on NSAIDs without anti-IL-6 therapy or corticosteroids in Multicentric Castleman Disease with anasarca and hypoalbuminemia (causes fatal capillary-leak shock, renal failure & multiorgan failure)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Avoid NSAIDs/Aspirin",
            ],
        },
        "outcomes": {
            "optimal": "Initiating first-line anti-Interleukin-6 therapy—IV Siltuximab (a chimeric monoclonal antibody that directly binds and neutralizes human IL-6; or Tocilizumab anti-IL-6 receptor antibody) alongside initial systemic glucocorticoids—halts IL-6-driven B symptoms, hypoalbuminemia, capillary-leak anasarca, and anemia in Idiopathic Multicentric Castleman Disease (whereas HHV-8/HIV-associated Multicentric Castleman Disease is treated with Rituximab +/- Etoposide, and Unicentric Castleman Disease is cured by complete surgical resection!).",
            "interactionWarning": "Keep Castleman Disease crystal clear: Angiofollicular lymph node hyperplasia driven by Interleukin-6 (IL-6) -> lymph node biopsy shows concentric 'Onion-skin' mantle-zone lymphocytes + hyalinized germinal center vessel ('Lollipop' sign) -> Unicentric (single node -> Surgical excision); Idiopathic Multicentric (HIV/HHV-8 negative -> Siltuximab anti-IL-6); HHV-8+ Multicentric (HIV+ -> Rituximab +/- Etoposide)!",
            "wrong": "Diffuse lymphadenopathy + B symptoms + hepatosplenomegaly + anasarca + sky-high CRP/IL-6 + 'onion-skin' & 'lollipop' lymph node biopsy (HIV/HHV-8 negative) is Idiopathic Multicentric Castleman Disease—first-line is Siltuximab (anti-IL-6) +/- Corticosteroids.",
            "dangerous": "Leaving Multicentric Castleman Disease untreated or giving NSAIDs leads to progressive capillary-leak shock, renal failure, and secondary lymphoma.",
        },
        "outcomes_ne": {
            "optimal": "इडियोप्याथिक मल्टिसेन्ट्रिक क्यासलम्यान डिजिज (IL-6 साइटोकाइन अधिकता: उच्च ज्वरो, राति पसिना, तौल घट्ने, शरीरभरि लिम्फ नोड सुन्निने, एनासार्का, उच्च CRP र बायोप्सीमा 'प्याजको बोक्रा' र 'ललिपप' स्वरूप; HIV/HHV-8 नेगेटिभ) को पहिलो उपचार एन्टी-IL-6 मोनोक्लोनल एन्टिबडी सिल्टुक्सिम्याब (Siltuximab — वा टोसिलिजुम्याब) र सुरुमा स्टेरोइड हो (HHV-8+ भए रिटुक्सिम्याब दिइन्छ)।",
            "interactionWarning": "एक ठाउँमा मात्र सीमित (Unicentric) क्यासलम्यान डिजिज शल्यक्रियाले निको हुन्छ भने मल्टिसेन्ट्रिकमा एन्टी-IL-6 (सिल्टुक्सिम्याब) मुख्य उपचार हो।",
            "wrong": "एन्टिबायोटिक/NSAIDs दिनु या स्प्लेनेक्टोमी गर्नु गलत हो।",
            "dangerous": "मल्टिसेन्ट्रिक क्यासलम्यान डिजिजको उपचार नगर्दा क्यापिलरी-लिक शक र बहु-अङ्ग विफलता हुन्छ।",
        },
        "clinicalPearl": "Castleman Disease (angiofollicular lymph node hyperplasia driven by Interleukin-6 [IL-6] -> concentric 'Onion-skin' mantle zone + penetrating hyalinized vessel ['Lollipop' sign]): Unicentric -> Surgical excision; Idiopathic Multicentric (HIV/HHV-8 negative -> fevers, night sweats, generalized adenopathy, hepatosplenomegaly, anasarca, high CRP/IL-6) -> 1st-line = Siltuximab (anti-IL-6) +/- Steroids; HHV-8+ Multicentric -> Rituximab (+/- Etoposide)!",
        "pearl_ne": "क्यासलम्यान डिजिज (IL-6 अधिकता -> बायोप्सीमा 'प्याजको बोक्रा' र 'ललिपप' चिन्ह): एक ठाउँमा सीमित भए शल्यक्रिया, इडियोप्याथिक मल्टिसेन्ट्रिक (HIV/HHV-8 नेगेटिभ) भए पहिलो उपचार सिल्टुक्सिम्याब (Siltuximab — anti-IL-6) +/- स्टेरोइड र HHV-8 पोजेटिभ भए रिटुक्सिम्याब हो।",
    },
    {
        "id": "heme_091",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "copper-deficiency-myeloneuropathy-pancytopenia-zinc-excess-gastric-bypass",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Rai",
            "age": 52,
            "sex": "Female",
            "voicePitch": 0.98,
            "voiceRate": 0.96,
            "avatarSeed": "senior_female_3",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "122/76 mmHg",
            "hr": "80 bpm",
            "allergies": ["None"],
            "history": [
                "52-year-old woman (who had Roux-en-Y gastric bypass surgery 4 years ago and has been using zinc-containing denture adhesive cream / high-dose zinc supplements) presenting with fatigue, spastic-ataxic gait, numbness in her feet, and loss of dorsal-column vibration/proprioception",
                "Labs mimic Vitamin B12 deficiency and MDS: normocytic/macrocytic anemia (Hemoglobin 8.7 g/dL, MCV 98 fL), marked NEUTROPENIA (ANC 640/uL), bone marrow showing cytoplasmic vacuolization of erythroid/myeloid precursors and ringed sideroblasts, COMPLETELY NORMAL Vitamin B12, MMA, and Folate, markedly LOW serum Copper (22 mcg/dL) and Ceruloplasmin (8 mg/dL), and elevated serum Zinc (Copper Deficiency Myeloneuropathy & Cytopenias)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, after gastric bypass surgery and using zinc denture cream, I developed anemia, low white blood cells, and foot numbness with poor balance, yet my Vitamin B12, methylmalonic acid, and folate are normal while my serum copper and ceruloplasmin are very low.",
        "dialogue_ne": "डाक्टर साब, ग्यास्ट्रिक बाइपास शल्यक्रिया र जिंकयुक्त डेन्चर क्रिम प्रयोग गरेपछि मलाई एनिमिया, सेतो रक्तकोष कम (न्युट्रोपेनिया) र खुट्टा झमझमाएर सन्तुलन बिग्रिने भइरहेको छ, तर भिटामिन B12, MMA र फोलेट सामान्य हुँदाहुँदै रगतमा कपर (तामा) र सेरुलोप्लाज्मिन निकै कम (कपर डेफिसियन्सी) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Oral or Intravenous Copper supplementation (Elemental Copper 2–8 mg/day tapered) + DISCONTINUE excess Zinc supplements / zinc-containing denture cream immediately (zinc induces intestinal metallothionein that traps and blocks copper absorption!)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Eliminate exogenous zinc excess immediately + Initiate Copper replacement therapy (rapidly reverses anemia and neutropenia within weeks and halts dorsal-column myeloneuropathy progression)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Increase Oral Zinc supplementation to 150 mg daily and prescribe Oral Ferrous Sulfate alone",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Initiate Azacitidine chemotherapy for suspected Myelodysplastic Syndrome without replacing copper",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Escalate high-dose Zinc supplementation and give Azacitidine chemotherapy in a copper-deficient patient (causes irreversible spastic paraplegia & severe neutropenic sepsis)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Once daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Immediately discontinuing excess Zinc intake (zinc-containing denture adhesives or cold remedies—which upregulate enterocyte metallothionein that binds copper with high affinity and sheds it into stool!) and initiating Copper replacement therapy rapidly normalize neutropenia and anemia within 4–8 weeks while halting further dorsal-column and corticospinal myeloneuropathy.",
            "interactionWarning": "Always check Serum Copper and Ceruloplasmin whenever a patient presents with 'Vitamin B12-like' subacute combined degeneration (ataxia, dorsal column loss) PLUS Anemia + Neutropenia + Ringed Sideroblasts / cytoplasmic marrow vacuoles, yet has NORMAL Vitamin B12 and Methylmalonic Acid—especially after bariatric gastric bypass, celiac/malabsorption, or high-dose Zinc intake!",
            "wrong": "Bariatric gastric bypass / excess zinc intake + anemia + neutropenia + subacute combined degeneration neuropathy + normal B12/MMA + low Copper & Ceruloplasmin is Copper Deficiency—STOP excess Zinc + Copper supplementation.",
            "dangerous": "Giving more zinc or cytotoxic MDS chemotherapy worsens copper depletion, leading to permanent spinal cord paralysis and neutropenic infection.",
        },
        "outcomes_ne": {
            "optimal": "कपर (तामा) डेफिसियन्सी माइलोन्युरोप्याथी र साइटोपेनिया (ग्यास्ट्रिक बाइपास शल्यक्रिया वा अत्यधिक जिंक सेवनपछि भिटामिन B12/MMA सामान्य हुँदाहुँदै एनिमिया, न्युट्रोपेनिया, रिङ्ड साइडरोब्लास्ट्स र खुट्टा झमझमाएर सन्तुलन बिग्रिने; कम सिरम कपर र सेरुलोप्लाज्मिन) मा तुरुन्त अत्यधिक जिंक बन्द गरी कपर प्रतिस्थापन सुरु गर्नुपर्छ।",
            "interactionWarning": "जिंकले आन्द्रामा मेटालोथायोनिन बढाएर कपर अवशोषण रोक्छ, जसले ठ्याक्कै भिटामिन B12 कमी जस्तै स्नायु रोग र MDS जस्तै एनिमिया/न्युट्रोपेनिया गराउँछ।",
            "wrong": "जिंक बढाउनु या MDS ठानेर एजासिटिडिन दिनु गलत हो।",
            "dangerous": "जिंक जारी राख्दा स्थायी स्पाइनल कर्ड पक्षघात र गम्भीर संक्रमण हुन्छ।",
        },
        "clinicalPearl": "Copper Deficiency Myeloneuropathy & Cytopenias (bariatric gastric bypass, malabsorption, or excess Zinc intake [zinc induces enterocyte metallothionein blocking copper absorption] -> mimics BOTH Vitamin B12 deficiency [subacute combined degeneration dorsal-column ataxia] AND MDS [anemia, NEUTROPENIA, marrow cytoplasmic vacuoles & ringed sideroblasts], with NORMAL B12/MMA, LOW serum Copper & Ceruloplasmin): STOP excess Zinc + Copper supplementation!",
        "pearl_ne": "कपर डेफिसियन्सी (ग्यास्ट्रिक बाइपास वा अत्यधिक जिंक सेवन -> भिटामिन B12 र MMA सामान्य हुँदाहुँदै एनिमिया, न्युट्रोपेनिया, रिङ्ड साइडरोब्लास्ट्स र स्पाइनल कर्ड एटाक्सिया, कम सिरम कपर र सेरुलोप्लाज्मिन) को उपचार अत्यधिक जिंक बन्द गरी कपर प्रतिस्थापन गर्नु हो।",
    },
]
NEW_CASES += [
    {
        "id": "heme_092",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "chronic-neutrophilic-leukemia-cnl-csf3r-mutation-high-lap-ruxolitinib",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Bhandari",
            "age": 66,
            "sex": "Male",
            "voicePitch": 0.9,
            "voiceRate": 0.92,
            "avatarSeed": "senior_male_3",
        },
        "vitals": {
            "temp": "37.4°C",
            "bp": "128/80 mmHg",
            "hr": "84 bpm",
            "allergies": ["None"],
            "history": [
                "66-year-old man presenting with fatigue, night sweats, gouty arthritis, easy bruising, and hepatosplenomegaly, with NO underlying infection, inflammation, or solid malignancy",
                "Labs show sustained marked mature neutrophilia (WBC 64,000/uL with 88% segmented neutrophils and bands, <10% immature myeloid precursors, <1% blasts, no basophilia, no monocytosis), ELEVATED Leukocyte Alkaline Phosphatase (LAP) score, NEGATIVE BCR-ABL1 t(9;22) and negative JAK2 V617F, and activating CSF3R T618I (G-CSF receptor) mutation (Chronic Neutrophilic Leukemia — CNL)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I have fatigue, night sweats, an enlarged liver and spleen, sustained high white blood cells of 64,000 made almost entirely of mature neutrophils, high LAP score, negative BCR-ABL1, and an activating CSF3R gene mutation.",
        "dialogue_ne": "डाक्टर साब, मलाई थकान, राति पसिना आउने, कलेजो र फियो सुन्निएको, रगतमा सेतो रक्तकोष ६४,००० उच्च भई लगभग सबै परिपक्व न्युट्रोफिल मात्र रहेको, उच्च LAP स्कोर, BCR-ABL1 नेगेटिभ र CSF3R जिन उत्परिवर्तन (क्रोनिक न्युट्रोफिलिक ल्युकेमिया — CNL) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Targeted JAK1/2 Inhibitor therapy (Oral Ruxolitinib — inhibits downstream JAK-STAT signaling driven by CSF3R mutations!) + Oral Hydroxyurea cytoreduction & Allogeneic HSCT evaluation in eligible patients",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Hematology myeloproliferative neoplasm therapy with Ruxolitinib (or Hydroxyurea) to control CSF3R-driven mature neutrophilic leukocytosis and splenomegaly + Allopurinol hyperuricemia prophylaxis",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Pegfilgrastim (G-CSF) injections + Oral Prednisolone 60mg daily",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Reassure that a clonal CSF3R-mutated WBC of 64,000/uL with hepatosplenomegaly requires no treatment",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Administer Pegfilgrastim (G-CSF) + Prednisolone in a CSF3R-mutated Chronic Neutrophilic Leukemia patient (super-activates the mutated G-CSF receptor, triggering extreme leukostasis & intracranial hemorrhage)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Twice daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Initiating targeted Oral Ruxolitinib (which blocks constitutive JAK-STAT signaling activated by CSF3R G-CSF receptor mutations) alongside Hydroxyurea cytoreduction, Allopurinol hyperuricemia prophylaxis, and Allogeneic HSCT evaluation in fit patients controls Chronic Neutrophilic Leukemia (CNL).",
            "interactionWarning": "Master the CML vs. Chronic Neutrophilic Leukemia (CNL) comparison: CML = t(9;22) BCR-ABL1 + 'myeloid bulge' (myelocytes/metamyelocytes/bands/neutrophils) + basophilia + LOW LAP score -> Imatinib/Dasatinib; CNL = activating CSF3R (G-CSF receptor) mutation + >80% MATURE segmented neutrophils/bands + NO basophilia + HIGH LAP score + negative BCR-ABL1 -> Ruxolitinib / Hydroxyurea!",
            "wrong": "Splenomegaly + sustained leukocytosis (>=25,000/uL) with >80% mature neutrophils/bands + negative BCR-ABL1 + activating CSF3R mutation is Chronic Neutrophilic Leukemia (CNL)—treat with Ruxolitinib (+/- Hydroxyurea / Allogeneic HSCT).",
            "dangerous": "Giving exogenous G-CSF (Filgrastim/Pegfilgrastim) or high-dose steroids spikes mature neutrophils >150,000/uL, causing leukostasis and fatal cerebral hemorrhage.",
        },
        "outcomes_ne": {
            "optimal": "क्रोनिक न्युट्रोफिलिक ल्युकेमिया (CNL — CSF3R जिन उत्परिवर्तन: परिपक्व न्युट्रोफिल मात्र अत्यधिक उच्च, फियो/कलेजो सुन्निने, उच्च LAP स्कोर र BCR-ABL1 नेगेटिभ) मा लक्षित JAK1/2 इन्हिबिटर रुक्सोलिटिनिब (Ruxolitinib), हाइड्रोक्सीयुरिया र योग्य बिरामीमा एलोजेनिक HSCT विचार गरिन्छ (G-CSF निषेधित छ)।",
            "interactionWarning": "CML मा BCR-ABL1 पोजेटिभ र LAP स्कोर कम हुन्छ भने CNL मा BCR-ABL1 नेगेटिभ, CSF3R पोजेटिभ र LAP स्कोर उच्च हुन्छ।",
            "wrong": "पेगफिल्ग्रास्टिम (G-CSF) दिनु या उपचार नगरी छोड्नु प्राणघातक हुन्छ।",
            "dangerous": "CSF3R उत्परिवर्तन भएको बिरामीमा G-CSF दिँदा सेतो रक्तकोष अत्यधिक बढेर मस्तिष्क रक्तस्राव हुन्छ।",
        },
        "clinicalPearl": "Chronic Neutrophilic Leukemia (CNL: rare BCR-ABL1-negative myeloproliferative neoplasm driven by activating CSF3R [G-CSF receptor] mutation -> sustained leukocytosis >=25,000/uL with >80% MATURE neutrophils/bands, hepatosplenomegaly, HIGH LAP score [vs. CML: BCR-ABL1+ & LOW LAP]): Oral Ruxolitinib (JAK1/2 inhibitor) + Hydroxyurea (Allogeneic HSCT is only cure; AVOID G-CSF!).",
        "pearl_ne": "क्रोनिक न्युट्रोफिलिक ल्युकेमिया (CNL — BCR-ABL1 नेगेटिभ, CSF3R उत्परिवर्तन: >८०% परिपक्व न्युट्रोफिलसहित उच्च WBC, फियो सुन्निने र उच्च LAP स्कोर) को उपचार रुक्सोलिटिनिब (JAK1/2 इन्हिबिटर) र हाइड्रोक्सीयुरिया हो (G-CSF निषेधित छ)।",
    },
    {
        "id": "heme_093",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "hyperleukocytosis-leukostasis-aml-blast-crisis-hypoxia-blurry-vision-leukapheresis",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Karki",
            "age": 51,
            "sex": "Male",
            "voicePitch": 0.94,
            "voiceRate": 0.96,
            "avatarSeed": "adult_male_2",
        },
        "vitals": {
            "temp": "38.3°C",
            "bp": "116/72 mmHg",
            "hr": "124 bpm",
            "allergies": ["None"],
            "history": [
                "51-year-old man with newly diagnosed Acute Myeloid Leukemia (AML) presenting to the ER with acute dyspnea, tachypnea (RR 30/min), hypoxemia (SpO2 86% on room air), diffuse bilateral pulmonary infiltrates, blurry vision with retinal hemorrhages, headache, and lethargy/confusion",
                "Labs show extreme blast hyperleukocytosis (WBC 218,000/uL with 84% large rigid myeloblasts), Hemoglobin 7.8 g/dL, and platelets 32,000/uL (Symptomatic Leukostasis — Hematologic Emergency)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I have newly diagnosed Acute Myeloid Leukemia with a white blood cell count of 218,000, and I suddenly developed severe shortness of breath with 86% oxygen saturation, blurry vision, headache, and confusion.",
        "dialogue_ne": "डाक्टर साब, एक्युट माइलॉयड ल्युकेमिया भएको मेरो सेतो रक्तकोष २,१८,००० अत्यधिक उच्च पुगेपछि एक्कासि सास फेर्न गाह्रो भई अक्सिजन ८६% मा झरेको, आँखा धमिलो देखिने, टाउको दुख्ने र अलमल (ल्युकोस्टासिस) भइरहेको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "EMERGENT Leukapheresis (rapidly removes circulating rigid myeloblasts!) + Immediate Cytoreductive Therapy (Oral Hydroxyurea / Induction Chemotherapy) + Aggressive IV Hydration & Rasburicase/Allopurinol (AVOID unnecessary Packed RBC transfusions until WBC is lowered!)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Oncologic emergency Leukostasis protocol: Emergent Leukapheresis + Prompt cytoreduction (Hydroxyurea/chemotherapy) + Tumor Lysis Syndrome prophylaxis (IV fluids + Rasburicase/Allopurinol), deferring non-emergent PRBC transfusion to prevent blood viscosity spike",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Infuse 4 units of Packed Red Blood Cells rapidly BEFORE performing leukapheresis or cytoreduction (markedly increases whole-blood viscosity and precipitates fatal stroke)",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Administer Pegfilgrastim (G-CSF) and discharge home without cytoreduction",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Infuse 4 units of Packed RBCs + Pegfilgrastim without Leukapheresis or Hydroxyurea at WBC 218,000/uL with hypoxic/neurologic leukostasis (triggers catastrophic pulmonary microcirculatory occlusion & fatal intracranial hemorrhage)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Increase fluid and dietary fiber intake",
                "Do not stop therapy without medical advice",
            ],
        },
        "outcomes": {
            "optimal": "Initiating EMERGENT Leukapheresis (mechanically removing large, non-deformable myeloblasts plugging pulmonary and cerebral microvasculature) together with immediate cytoreduction (Hydroxyurea / induction chemotherapy), aggressive IV hydration, and Rasburicase/Allopurinol—while strictly avoiding non-essential Packed RBC transfusions until the WBC count is reduced—saves life in Symptomatic Leukostasis.",
            "interactionWarning": "Master the critical Leukostasis Blood-Transfusion Trap: Even though Hemoglobin is 7.8 g/dL, DO NOT transfuse Packed Red Blood Cells before lowering the blast count (unless hemodynamic hemorrhagic shock is present), because adding erythrocytes dramatically increases whole-blood viscosity and precipitates fatal cerebral hemorrhage or respiratory arrest! Also note: Leukostasis occurs at lower WBC (>50,000–100,000/uL) in AML than in CLL (>400,000/uL) because myeloblasts are much larger and stiffer than mature lymphocytes!",
            "wrong": "AML + WBC >100,000/uL (218,000/uL) + acute hypoxia/bilateral infiltrates + blurry vision/headache/confusion is Symptomatic Leukostasis—requires EMERGENT Leukapheresis + Cytoreduction (Hydroxyurea/Chemo) + TLS Prophylaxis (AVOID PRBC transfusion until WBC lowered!).",
            "dangerous": "Transfusing packed RBCs before cytoreduction in hyperleukocytic leukostasis spikes blood viscosity and triggers fatal intracranial hemorrhage.",
        },
        "outcomes_ne": {
            "optimal": "ल्युकोस्टासिस (AML मा सेतो रक्तकोष >१,००,०००–२,१८,००० उच्च भई कडा माइलोब्लास्ट्सले फोक्सो र मस्तिष्कका स-साना रक्तनली थुन्दा: अक्सिजन ८६% कम, धमिलो दृष्टि, टाउको दुखाइ र अलमल) मा तुरुन्त आकस्मिक ल्युकाफेरेसिस (Leukapheresis), तुरुन्त साइटोरिडक्सन (हाइड्रोक्सीयुरिया/केमोथेरापी) र IV हाइड्रेसन + र्‍यास्ब्युरिकेज दिनुपर्छ (WBC नघटाएसम्म अनावश्यक RBC रगत नचढाउनुहोस्)।",
            "interactionWarning": "ल्युकोस्टासिसमा WBC नघटाई पहिले प्याक्ड RBC रगत चढाउँदा रगतको गाढापन (Viscosity) झन् बढेर मस्तिष्क रक्तस्राव र मृत्यु हुन सक्छ।",
            "wrong": "पहिले ४ युनिट रगत चढाउनु या G-CSF दिनु प्राणघातक हुन्छ।",
            "dangerous": "WBC २,१८,००० हुँदा पहिले रगत चढाउँदा घातक मस्तिष्क रक्तस्राव हुन्छ।",
        },
        "clinicalPearl": "Symptomatic Leukostasis (Hematologic Emergency: AML with WBC >50,000–100,000/uL -> large rigid myeloblasts plug pulmonary & cerebral capillaries -> dyspnea/hypoxia/bilateral infiltrates + blurry vision/headache/confusion/intracranial hemorrhage): (1) EMERGENT Leukapheresis + Immediate Cytoreduction (Hydroxyurea / Chemo); (2) IV Hydration + Rasburicase/Allopurinol; (3) AVOID Packed RBC transfusions until WBC is lowered (prevents lethal viscosity spike)!",
        "pearl_ne": "ल्युकोस्टासिस (AML मा WBC >१,००,००० उच्च भई कडा माइलोब्लास्ट्सले फोक्सो र मस्तिष्कका रक्तनली थुन्दा: सास फुल्ने/अक्सिजन कम + धमिलो दृष्टि/टाउको दुखाइ/अलमल) मा तुरुन्त आकस्मिक ल्युकाफेरेसिस, तुरुन्त हाइड्रोक्सीयुरिया/केमोथेरापी र IV हाइड्रेसन + र्‍यास्ब्युरिकेज दिनुपर्छ (WBC नघटाई RBC रगत नचढाउनुहोस्)।",
    },
    {
        "id": "heme_094",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "tumor-lysis-syndrome-established-hyperkalemia-hyperphosphatemia-hypocalcemia-rasburicase",
        "difficulty": "Hard",
        "patient": {
            "name": "Aarav Prasad Sharma",
            "age": 16,
            "sex": "Male",
            "voicePitch": 1.04,
            "voiceRate": 0.98,
            "avatarSeed": "young_male_2",
        },
        "vitals": {
            "temp": "37.8°C",
            "bp": "112/68 mmHg",
            "hr": "118 bpm",
            "allergies": ["None"],
            "history": [
                "16-year-old boy who started induction chemotherapy for T-cell Acute Lymphoblastic Leukemia 24 hours ago and now develops muscle cramps, perioral tingling, positive Chvostek sign, oliguria, and peaked T-waves on ECG",
                "Labs confirm full-blown Established Tumor Lysis Syndrome (TLS): Potassium 6.6 mEq/L (hyperkalemia), Phosphorus 8.4 mg/dL (hyperphosphatemia), Calcium 6.7 mg/dL (secondary hypocalcemia), Uric Acid 14.2 mg/dL (hyperuricemia), and Creatinine 2.8 mg/dL (acute kidney injury)",
                "Normal G6PD activity; no drug allergies",
            ],
        },
        "dialogue": "Doctor, twenty-four hours after starting leukemia chemotherapy, I developed muscle cramps, tingling, low urine output, peaked T-waves on ECG, potassium of 6.6, phosphorus of 8.4, low calcium of 6.7, uric acid of 14.2, and creatinine of 2.8.",
        "dialogue_ne": "डाक्टर साब, ल्युकेमियाको केमोथेरापी सुरु गरेको २४ घण्टापछि मलाई मांसपेशी बाउँडिने, झमझमाउने, पिसाब कम हुने, ECG मा अग्ला T-वेभ, पोटासियम ६.६ उच्च, फस्फोरस ८.४ उच्च, क्याल्सियम ६.७ कम, युरिक एसिड १४.२ उच्च र क्रिएटिनिन २.८ (ट्युमर लाइसिस सिन्ड्रोम — TLS) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Emergent Hyperkalemia Cardioprotection (IV Calcium Gluconate for peaked T-waves + IV Regular Insulin/Dextrose & Albuterol) + Aggressive IV 0.9% Normal Saline + IV Rasburicase (degrades existing uric acid!) + Oral Sevelamer phosphate binder (avoid Calcium replacement unless symptomatic tetany/arrhythmia & avoid urine alkalinization!)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "ICU Tumor Lysis Syndrome emergency protocol: Stabilize hyperkalemic myocardium (IV Calcium Gluconate + Insulin/Dextrose) + Vigorous IV Normal Saline + IV Rasburicase + Sevelamer (prepare urgent hemodialysis if refractory oliguric hyperkalemia/hyperphosphatemia)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Administer IV Sodium Bicarbonate alkalinization + High-dose IV Calcium Gluconate boluses for asymptomatic hypocalcemia + Allopurinol alone (Allopurinol only blocks NEW uric acid formation, not existing uric acid of 14.2!)",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Potassium Chloride + Spironolactone + Oral Phosphate",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Give Potassium Chloride + Spironolactone + Sodium Bicarbonate alkalinization in a hyperkalemic (K+ 6.6) TLS patient (causes fatal hyperkalemic cardiac arrest & calcium-phosphate renal precipitation)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Stabilizing the hyperkalemic myocardium immediately (IV Calcium Gluconate for peaked T-waves plus IV Insulin/Dextrose to shift K+ intracellularly), infusing aggressive IV 0.9% Normal Saline, administering IV Rasburicase (which enzymatically converts existing uric acid of 14.2 mg/dL into soluble allantoin—unlike Allopurinol, which only inhibits xanthine oxidase to block new synthesis!), binding gut phosphorus with Sevelamer, and avoiding urinary sodium bicarbonate alkalinization (which worsens calcium-phosphate tubular precipitation!) save life in Established Tumor Lysis Syndrome.",
            "interactionWarning": "Remember why Urinary Alkalinization (Sodium Bicarbonate) is NO LONGER recommended in Tumor Lysis Syndrome: Raising urine pH >7.0 reduces uric acid crystallization, BUT severely accelerates Calcium-Phosphate precipitation in renal tubules and lowers ionized calcium further—and IV Rasburicase eliminates uric acid rapidly without needing alkaline urine!",
            "wrong": "Recent chemo (12–72h) + Hyperkalemia (6.6) + Hyperphosphatemia (8.4) + Hypocalcemia (6.7) + Hyperuricemia (14.2) + AKI is Established Tumor Lysis Syndrome—treat Hyperkalemia (IV Calcium Gluconate + Insulin/Dextrose) + IV Normal Saline + IV Rasburicase + Sevelamer (+/- Dialysis).",
            "dangerous": "Giving potassium or potassium-sparing diuretics at K+ 6.6 mEq/L with peaked T-waves triggers immediate ventricular fibrillation/asystole.",
        },
        "outcomes_ne": {
            "optimal": "स्थापित ट्युमर लाइसिस सिन्ड्रोम (TLS — केमोथेरापीको १२–७२ घण्टाभित्र उच्च पोटासियम ६.६ + उच्च फस्फोरस ८.४ + कम क्याल्सियम ६.७ + उच्च युरिक एसिड १४.२ + मिर्गौला चोट) मा: (१) हाइपरक्यालेमियाका लागि IV क्याल्सियम ग्लुकोनेट + IV इन्सुलिन/डेक्सट्रोज; (२) प्रशस्त IV ०.९% नर्मल सलाइन; (३) बनिसकेको युरिक एसिड पगाल्न IV र्‍यास्ब्युरिकेज (Rasburicase); (४) सेभेलामर फस्फेट बाइन्डर दिनुपर्छ (सोडियम बाइकार्बोनेट नदिनुहोस्)।",
            "interactionWarning": "एलोप्युरिनोलले नयाँ युरिक एसिड बन्न मात्र रोक्छ, तर बनिसकेको उच्च युरिक एसिड पगाल्न र्‍यास्ब्युरिकेज (Rasburicase) नै चाहिन्छ।",
            "wrong": "सोडियम बाइकार्बोनेट वा एलोप्युरिनोल मात्र दिनु गलत हो।",
            "dangerous": "पोटासियम ६.६ र ECG परिवर्तन हुँदा पोटासियम वा स्पिरोनोल्याक्टोन दिँदा तुरुन्त हृदयघात (Cardiac arrest) हुन्छ।",
        },
        "clinicalPearl": "Established Tumor Lysis Syndrome (12–72h after chemo -> Hyperkalemia + Hyperphosphatemia + Secondary Hypocalcemia + Hyperuricemia + AKI): (1) Hyperkalemia rescue (IV Calcium Gluconate for ECG changes + IV Insulin/Dextrose); (2) Aggressive IV 0.9% Normal Saline; (3) IV Rasburicase (degrades existing uric acid; Allopurinol only prevents new synthesis!); (4) Sevelamer phosphate binder; (5) AVOID Sodium Bicarbonate (worsens calcium-phosphate renal precipitation) & Urgent Hemodialysis if refractory!",
        "pearl_ne": "स्थापित ट्युमर लाइसिस सिन्ड्रोम (केमोथेरापीपछि उच्च पोटासियम + उच्च फस्फोरस + कम क्याल्सियम + उच्च युरिक एसिड + AKI): (१) हाइपरक्यालेमियाका लागि IV क्याल्सियम ग्लुकोनेट + IV इन्सुलिन/डेक्सट्रोज; (२) प्रशस्त IV सलाइन; (३) IV र्‍यास्ब्युरिकेज; (४) सेभेलामर (सोडियम बाइकार्बोनेट नदिनुहोस्; सुधार नभए आकस्मिक डायलाइसिस)।",
    },
    {
        "id": "heme_095",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "antithrombin-iii-deficiency-heparin-resistance-dvt-recurrent-thrombosis",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Thapa",
            "age": 29,
            "sex": "Female",
            "voicePitch": 1.08,
            "voiceRate": 1.0,
            "avatarSeed": "adult_female_8",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "118/74 mmHg",
            "hr": "92 bpm",
            "allergies": ["None"],
            "history": [
                "29-year-old woman with a strong autosomal dominant family history of unprovoked venous thromboembolism who presented with an acute iliofemoral Deep Vein Thrombosis (DVT) and exhibits profound 'Heparin Resistance'—her aPTT fails to prolong despite escalating Unfractionated Heparin infusions >35,000 units/day",
                "Labs show normal platelet count (255,000/uL — excluding HIT!), normal anti-PF4 antibodies, and markedly reduced functional Antithrombin III activity (36%; normal 80–120%) (Hereditary Antithrombin III Deficiency)",
                "Not currently pregnant; no drug allergies",
            ],
        },
        "dialogue": "Doctor, I have a strong family history of blood clots and an acute leg deep vein thrombosis, and my aPTT refuses to rise despite massive escalating doses of Unfractionated Heparin, with normal platelets and low Antithrombin III activity of 36%.",
        "dialogue_ne": "डाक्टर साब, परिवारमा रगत जम्ने समस्याको इतिहास भएको मलाई खुट्टामा DVT भएको छ र अत्यधिक मात्रामा हेपारिन सुई दिँदा पनि मेरो aPTT बढिरहेको छैन (हेपारिन रेजिस्टेन्स), प्लेटलेट सामान्य छ तर एन्टीथ्रम्बिन III गतिविधि ३६% कम देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Switch to a Direct Thrombin Inhibitor (IV Argatroban or Bivalirudin — acts independently of Antithrombin III!) or Direct Oral Anticoagulant (Apixaban/Rivaroxaban) bridged to lifelong Warfarin (+/- Antithrombin III concentrate if heparin required)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Bypass Antithrombin III-dependent heparin resistance by initiating a Direct Thrombin Inhibitor (Argatroban/Bivalirudin) or direct Factor Xa inhibitor (Apixaban/Rivaroxaban) / Warfarin for chronic thromboprophylaxis",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Discontinue all anticoagulation and prescribe Oral Aspirin 81mg alone",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe combined Estrogen-Progestin oral contraceptive pills",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Stop all therapeutic anticoagulation and prescribe Estrogen oral contraceptives in an Antithrombin III-deficient patient with acute iliofemoral DVT (causes fatal massive pulmonary embolism)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Twice daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Avoid NSAIDs/Aspirin",
            ],
        },
        "outcomes": {
            "optimal": "Switching immediately to an Antithrombin-independent anticoagulant—such as an intravenous Direct Thrombin Inhibitor (Argatroban or Bivalirudin) or Direct Oral Anticoagulant (Apixaban or Rivaroxaban) / long-term Warfarin (or co-administering recombinant/plasma-derived Antithrombin III concentrate if heparin is required for cardiopulmonary bypass)—overcomes Heparin Resistance and prevents clot extension in Hereditary Antithrombin III Deficiency.",
            "interactionWarning": "Understand the exact pharmacology of Heparin Resistance: Unfractionated Heparin and Low-Molecular-Weight Heparin exert their anticoagulant effect by binding and inducing a 1,000-fold conformational activation of endogenous Antithrombin III (which inactivates Thrombin [IIa] and Factor Xa)—so patients with hereditary or acquired (nephrotic syndrome urinary loss, cirrhosis, L-asparaginase) Antithrombin III deficiency fail to prolong aPTT on standard heparin!",
            "wrong": "Family history of VTE + acute DVT + 'Heparin Resistance' (aPTT fails to prolong despite high-dose UFH) + normal platelets + low Antithrombin III activity (36%) is Antithrombin III Deficiency—switch to Direct Thrombin Inhibitor (Argatroban/Bivalirudin) or DOAC (Apixaban/Rivaroxaban) / Warfarin (+/- AT-III concentrate).",
            "dangerous": "Stopping anticoagulation or prescribing estrogen contraceptives in Antithrombin III deficiency precipitates lethal pulmonary embolism.",
        },
        "outcomes_ne": {
            "optimal": "एन्टीथ्रम्बिन III डेफिसियन्सी (वंशाणुगत वा नेफ्रोटिक सिन्ड्रोम: DVT र अत्यधिक मात्रामा हेपारिन दिँदा पनि aPTT नबढ्ने 'हेपारिन रेजिस्टेन्स', प्लेटलेट सामान्य र कम एन्टीथ्रम्बिन III गतिविधि) मा एन्टीथ्रम्बिनमा निर्भर नहुने डाइरेक्ट थ्रम्बिन इन्हिबिटर (IV अर्गाट्रोबान/बिभालिरुडिन) वा डाइरेक्ट ओरल एन्टिकोएगुलेन्ट (एपिक्साबान/रिभारोक्साबान) / वार्फारिन चलाउनुपर्छ (हेपारिन अनिवार्य भए AT-III कन्सन्ट्रेट थप्ने)।",
            "interactionWarning": "हेपारिनले शरीरको एन्टीथ्रम्बिन III लाई सक्रिय गरेर मात्र काम गर्ने भएकाले एन्टीथ्रम्बिन III कम भएका बिरामीमा हेपारिनले काम गर्दैन।",
            "wrong": "एन्टिकोएगुलेसन रोकेर एस्पिरिन वा इस्ट्रोजेन चक्की दिनु प्राणघातक हुन्छ।",
            "dangerous": "एन्टीथ्रम्बिन III कमीमा एन्टिकोएगुलेसन रोक्दा र इस्ट्रोजेन दिँदा घातक पल्मोनरी एम्बोलिज्म हुन्छ।",
        },
        "clinicalPearl": "Antithrombin III Deficiency (autosomal dominant or acquired [nephrotic syndrome urinary loss, cirrhosis, L-asparaginase] -> highest per-episode VTE risk among inherited thrombophilias + classic 'Heparin Resistance' [failure to prolong aPTT despite high-dose UFH, because Heparin requires Antithrombin III as its cofactor to inhibit Factors IIa & Xa!]): Switch to Direct Thrombin Inhibitor (Argatroban/Bivalirudin) or DOAC (Apixaban/Rivaroxaban) / Warfarin (+/- AT-III concentrate)!",
        "pearl_ne": "एन्टीथ्रम्बिन III डेफिसियन्सी (हेपारिनको कोफ्याक्टर कम हुँदा DVT सँगै उच्च मात्राको हेपारिनले पनि aPTT नबढ्ने 'हेपारिन रेजिस्टेन्स', प्लेटलेट सामान्य) मा एन्टीथ्रम्बिन-स्वतन्त्र डाइरेक्ट थ्रम्बिन इन्हिबिटर (अर्गाट्रोबान/बिभालिरुडिन) वा एपिक्साबान/रिभारोक्साबान / वार्फारिन चलाउनुपर्छ।",
    },
]
NEW_CASES += [
    {
        "id": "heme_096",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "prothrombin-g20210a-mutation-inherited-thrombophilia-elevated-prothrombin-vte",
        "difficulty": "Medium",
        "patient": {
            "name": "Bishnu Prasad Gurung",
            "age": 34,
            "sex": "Male",
            "voicePitch": 0.98,
            "voiceRate": 0.98,
            "avatarSeed": "adult_male_3",
        },
        "vitals": {
            "temp": "36.8°C",
            "bp": "124/78 mmHg",
            "hr": "94 bpm",
            "allergies": ["None"],
            "history": [
                "34-year-old man presenting after a 14-hour international flight with acute painful swelling of his left calf/thigh (proximal DVT confirmed by duplex ultrasound) and mild pleuritic chest pain with subsegmental pulmonary embolism on CTPA, with a family history of VTE in his mother and brother",
                "Labs show normal platelet count, normal baseline PT and aPTT, negative Factor V Leiden, negative antiphospholipid antibodies, elevated plasma prothrombin (Factor II) activity (148%), and heterozygous Prothrombin G20210A 3'-untranslated region gain-of-function point mutation (#2 Inherited Thrombophilia)",
                "Hemodynamically stable; normal renal function; no drug allergies",
            ],
        },
        "dialogue": "Doctor, after a long international flight, I developed a left leg deep vein thrombosis and small pulmonary embolism like my mother and brother had, with negative Factor V Leiden but a heterozygous Prothrombin G20210A mutation.",
        "dialogue_ne": "डाक्टर साब, लामो हवाई यात्रापछि आमा र दाइमा जस्तै मेरो देब्रे खुट्टामा रगत जम्ने (DVT) र फोक्सोमा सानो पल्मोनरी एम्बोलिज्म देखिएको छ, फ्याक्टर V लेइडेन नेगेटिभ छ तर हेटेरोजाइगस प्रोथ्रम्बिन G20210A उत्परिवर्तन पुष्टि भएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "First-line Direct Oral Anticoagulant (Oral Apixaban 10mg BID x 7d then 5mg BID, or Rivaroxaban 15mg BID x 21d then 20mg daily for >=3–6 months) + Long-flight hydration/ambulation & Family genetic counseling",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Initiate therapeutic DOAC anticoagulation (Apixaban or Rivaroxaban) for acute DVT/PE associated with heterozygous Prothrombin G20210A mutation + Travel thromboprophylaxis education",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Prescribe Oral Aspirin 81mg daily alone without therapeutic anticoagulation",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Tranexamic acid 1000mg TID",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold therapeutic anticoagulation and prescribe Tranexamic acid in an acute DVT/PE patient with Prothrombin G20210A mutation (triggers massive saddle pulmonary embolism & obstructive shock)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Twice daily",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Do not stop therapy without medical advice",
                "Seek emergency care if symptoms worsen",
                "Avoid NSAIDs/Aspirin",
            ],
        },
        "outcomes": {
            "optimal": "Starting a first-line Direct Oral Anticoagulant (Oral Apixaban or Rivaroxaban for at least 3–6 months—without needing parenteral heparin lead-in in hemodynamically stable DVT/subsegmental PE) alongside long-haul travel hydration/leg exercises and family counseling treats heterozygous Prothrombin G20210A thrombosis safely.",
            "interactionWarning": "Keep the Top 2 Inherited Thrombophilias ranked in order: #1 = Factor V Leiden (Arg506Gln -> Activated Protein C resistance); #2 = Prothrombin G20210A mutation (3'-UTR G->A point mutation -> increased prothrombin mRNA stability -> ~30% higher circulating Prothrombin [Factor II] levels -> 3-fold increased VTE risk, diagnosed strictly by DNA PCR genetic testing since routine PT/aPTT are normal!).",
            "wrong": "Long flight + family history of VTE + DVT/PE + normal PT/aPTT + negative Factor V Leiden + Prothrombin G20210A mutation is Inherited Prothrombin G20210A Thrombophilia—treat with Direct Oral Anticoagulant (Apixaban or Rivaroxaban).",
            "dangerous": "Omitting therapeutic anticoagulation or giving antifibrinolytic Tranexamic acid risks clot propagation into a fatal saddle pulmonary embolism.",
        },
        "outcomes_ne": {
            "optimal": "प्रोथ्रम्बिन G20210A उत्परिवर्तन (दोस्रो प्रमुख वंशाणुगत थ्रम्बोफिलिया — प्रोथ्रम्बिन म्यासेन्जर RNA स्थिर भई रगतमा प्रोथ्रम्बिन फ्याक्टर II ~३०% बढ्दा DVT/PE हुने; नियमित PT/aPTT सामान्य) मा पहिलो उपचार डाइरेक्ट ओरल एन्टिकोएगुलेन्ट (एपिक्साबान वा रिभारोक्साबान कम्तीमा ३–६ महिना) र लामो यात्रामा पानी/हिँडडुलको सल्लाह हो।",
            "interactionWarning": "वंशाणुगत थ्रम्बोफिलियामा पहिलो नम्बरमा फ्याक्टर V लेइडेन र दोस्रो नम्बरमा प्रोथ्रम्बिन G20210A पर्दछन्।",
            "wrong": "एस्पिरिन मात्र दिनु या ट्रानेक्जामिक एसिड दिनु प्राणघातक हुन्छ।",
            "dangerous": "एन्टिकोएगुलेसन नदिई ट्रानेक्जामिक एसिड दिँदा घातक स्याडल पल्मोनरी एम्बोलिज्म हुन्छ।",
        },
        "clinicalPearl": "Prothrombin G20210A Mutation (#2 inherited thrombophilia after Factor V Leiden; autosomal dominant 3'-UTR G->A point mutation -> increased prothrombin mRNA stability -> elevated Factor II levels -> DVT/PE; normal routine PT/aPTT, diagnosed by PCR): Treat acute VTE with Direct Oral Anticoagulant (Apixaban or Rivaroxaban)!",
        "pearl_ne": "प्रोथ्रम्बिन G20210A उत्परिवर्तन (फ्याक्टर V लेइडेनपछिको दोस्रो प्रमुख वंशाणुगत थ्रम्बोफिलिया -> रगतमा प्रोथ्रम्बिन बढेर DVT/PE हुने, नियमित PT/aPTT सामान्य) मा एक्युट VTE को उपचार डाइरेक्ट ओरल एन्टिकोएगुलेन्ट (एपिक्साबान वा रिभारोक्साबान) हो।",
    },
    {
        "id": "heme_097",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "dabigatran-overdose-major-gi-hemorrhage-idarucizumab-reversal",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Bhandari",
            "age": 74,
            "sex": "Male",
            "voicePitch": 0.9,
            "voiceRate": 0.92,
            "avatarSeed": "senior_male_4",
        },
        "vitals": {
            "temp": "36.7°C",
            "bp": "88/52 mmHg",
            "hr": "122 bpm",
            "allergies": ["None"],
            "history": [
                "74-year-old man taking Oral Dabigatran (direct thrombin inhibitor — 80% renally cleared!) for atrial fibrillation who developed acute dehydration-induced kidney injury (eGFR dropped to 24 mL/min) and now presents to the ER with massive hematemesis, hypotension (88/52 mmHg), and tachycardia (HR 122 bpm)",
                "Labs show Hemoglobin dropped from 13.0 to 7.4 g/dL, markedly prolonged Thrombin Time (>120 sec) and aPTT (76 sec) (Dabigatran-Associated Life-Threatening Gastrointestinal Hemorrhage)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I take Dabigatran blood thinner and came to the emergency room vomiting large amounts of blood with low blood pressure of 88 over 52, hemoglobin of 7.4, kidney function down to eGFR 24, and markedly prolonged thrombin time and aPTT.",
        "dialogue_ne": "डाक्टर साब, डाबिगाट्रान रगत पातलो पार्ने औषधि खाइरहेको म रगत बान्ता गर्दै अस्पताल आएको छु, रक्तचाप ८८/५२ कम, हिमोग्लोबिन ७.४ झरेको, मिर्गौला eGFR २४ घटेको र थ्रम्बिन टाइम तथा aPTT अत्यधिक लम्बिएको (डाबिगाट्रान-सम्बन्धित गम्भीर रक्तस्राव) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "HOLD Dabigatran immediately + STAT Intravenous Idarucizumab (5 g IV — humanized monoclonal antibody fragment that binds Dabigatran with 350x higher affinity than thrombin for instant reversal!) + IV Saline, Packed RBC transfusion & Upper EGD",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Emergent Dabigatran hemorrhage reversal: Discontinue Dabigatran + Administer specific antidote Idarucizumab IV (or emergent hemodialysis if Idarucizumab unavailable, since Dabigatran is minimally protein-bound and dialyzable) + Resuscitation & Endoscopy",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Administer IV Vitamin K 10mg + IV Protamine Sulfate monotherapy without Idarucizumab",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Continue Dabigatran and prescribe Oral Aspirin 325mg + Ibuprofen",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Continue Dabigatran + Give Aspirin/Ibuprofen without Idarucizumab reversal or blood resuscitation in a hypotensive hematemesis patient (causes fatal hemorrhagic shock)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Avoid NSAIDs/Aspirin",
                "Do not stop therapy without medical advice",
            ],
        },
        "outcomes": {
            "optimal": "Holding Dabigatran immediately and administering STAT Intravenous Idarucizumab (5 g IV as two 2.5 g boluses—a monoclonal antibody Fab fragment that binds Dabigatran with ~350-fold higher affinity than thrombin, reversing anticoagulation within minutes!) alongside IV volume resuscitation, Packed RBC transfusion, and urgent upper endoscopy stops life-threatening Dabigatran hemorrhage.",
            "interactionWarning": "Master the Anticoagulant Antidote Board Table: (1) Warfarin -> 4-Factor PCC + IV Vitamin K; (2) Unfractionated Heparin (and partially LMWH) -> Protamine Sulfate; (3) Dabigatran (Direct Thrombin [IIa] Inhibitor, 80% renally cleared, dialyzable!) -> Idarucizumab; (4) Apixaban & Rivaroxaban (Direct Factor Xa Inhibitors) -> Andexanet alfa (or 4-Factor PCC)!",
            "wrong": "Dabigatran + renal impairment accumulation + life-threatening hematemesis with hypotension + markedly prolonged Thrombin Time & aPTT requires Holding Dabigatran + STAT IV Idarucizumab + Resuscitation / EGD.",
            "dangerous": "Relying on Vitamin K or Protamine (neither reverses Dabigatran!) or continuing anticoagulation during hypotensive hematemesis leads to fatal exsanguination.",
        },
        "outcomes_ne": {
            "optimal": "डाबिगाट्रान-सम्बन्धित गम्भीर रक्तस्राव (मिर्गौला खराबीमा ८०% मिर्गौलाबाट निस्किने डाबिगाट्रान जम्मा भई रगत बान्ता, रक्तचाप ८८/५२ कम र थ्रम्बिन टाइम/aPTT अत्यधिक लम्बिएको) मा तुरुन्त डाबिगाट्रान रोकी विशिष्ट एन्टिडोट IV इडारुसिजुम्याब (Idarucizumab ५ ग्राम IV), IV तरल पदार्थ/प्याक्ड RBC रगत र अप्पर इन्डोस्कोपी गर्नुपर्छ (भिटामिन K वा प्रोटामाइनले डाबिगाट्रान रोक्दैन)।",
            "interactionWarning": "एन्टिडोट तालिका: वार्फारिन = 4F-PCC + भिटामिन K; हेपारिन = प्रोटामाइन सल्फेट; डाबिगाट्रान = इडारुसिजुम्याब; एपिक्साबान/रिभारोक्साबान = एन्डेक्सानेट अल्फा (वा 4F-PCC)।",
            "wrong": "भिटामिन K र प्रोटामाइन दिनु या डाबिगाट्रान जारी राख्नु प्राणघातक हुन्छ।",
            "dangerous": "इडारुसिजुम्याब नदिँदा रगत बगेर हेमोरेजिक शकबाट मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Dabigatran Major Bleeding Reversal (oral Direct Thrombin [IIa] Inhibitor -> 80% renally excreted -> accumulates in AKI/CKD -> markedly prolonged Thrombin Time & aPTT): HOLD Dabigatran + STAT IV Idarucizumab (5 g IV monoclonal Fab antidote; hemodialysis also removes Dabigatran if antidote unavailable — Vitamin K & Protamine are INEFFECTIVE!) + Resuscitation!",
        "pearl_ne": "डाबिगाट्रान-सम्बन्धित गम्भीर रक्तस्राव (डाइरेक्ट थ्रम्बिन इन्हिबिटर -> मिर्गौला खराबीमा जम्मा भई लम्बिएको थ्रम्बिन टाइम र aPTT सहित गम्भीर रक्तस्राव) को विशिष्ट उपचार डाबिगाट्रान रोकी तुरुन्त IV इडारुसिजुम्याब (Idarucizumab) र रगत/तरल पुनर्जीवन दिनु हो।",
    },
    {
        "id": "heme_098",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "apixaban-factor-xa-inhibitor-intracranial-hemorrhage-andexanet-alfa-4f-pcc",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Adhikari",
            "age": 71,
            "sex": "Female",
            "voicePitch": 0.92,
            "voiceRate": 0.92,
            "avatarSeed": "senior_female_4",
        },
        "vitals": {
            "temp": "36.8°C",
            "bp": "176/98 mmHg",
            "hr": "88 bpm",
            "allergies": ["None"],
            "history": [
                "71-year-old woman taking Oral Apixaban 5 mg twice daily for non-valvular atrial fibrillation who fell and hit her head 2 hours ago, presenting to the ER with severe headache, vomiting, progressive drowsiness, and right-sided hemiparesis",
                "Emergent non-contrast Head CT reveals an acute left frontoparietal intracerebral hemorrhage (ICH) with surrounding edema, and anti-Factor Xa assay confirms active Apixaban anticoagulation (Apixaban-Associated Life-Threatening Intracranial Hemorrhage)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I take Apixaban blood thinner and after hitting my head two hours ago I developed a severe headache, vomiting, drowsiness, and right-sided weakness, with a brain bleed on head CT.",
        "dialogue_ne": "डाक्टर साब, एपिक्साबान रगत पातलो पार्ने औषधि खाइरहेकी म दुई घण्टाअघि टाउको ठोक्किएपछि बेस्सरी टाउको दुख्ने, बान्ता आउने, निद्रा लाग्ने र दायाँ पाखुरा/खुट्टा कमजोर भई हेड सीटीमा मस्तिष्कभित्र रक्तस्राव (इन्ट्राक्रैनियल हेमोरेज) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "HOLD Apixaban immediately + STAT Factor Xa Inhibitor Reversal: IV Andexanet alfa (recombinant decoy Factor Xa protein) or 4-Factor Prothrombin Complex Concentrate (4F-PCC) + Controlled systolic BP lowering (<140 mmHg) & Emergent Neurosurgery consult",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Emergent intracranial hemorrhage reversal protocol: Stop Apixaban + Infuse Andexanet alfa (or 4-Factor PCC if Andexanet unavailable) + Target systolic blood pressure <140 mmHg & Neurosurgical evaluation",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Administer IV Idarucizumab + IV Protamine Sulfate monotherapy",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Continue Apixaban and prescribe Oral Aspirin 325mg + Clopidogrel",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Continue Apixaban + Give Aspirin and Clopidogrel without Andexanet alfa or 4-Factor PCC in an acute intracerebral hemorrhage (causes catastrophic hematoma expansion & uncal brain herniation)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Avoid NSAIDs/Aspirin",
                "Do not stop therapy without medical advice",
            ],
        },
        "outcomes": {
            "optimal": "Holding Apixaban immediately, administering STAT IV Andexanet alfa (a recombinant modified human Factor Xa decoy protein that sequesters Apixaban/Rivaroxaban and rapidly restores endogenous Factor Xa activity—or 4-Factor Prothrombin Complex Concentrate [4F-PCC] if Andexanet alfa is unavailable), lowering systolic blood pressure smoothly to <140 mmHg (with IV Nicardipine/Labetalol), and obtaining an emergent Neurosurgery consultation halt hematoma expansion in Factor Xa Inhibitor Intracranial Hemorrhage.",
            "interactionWarning": "Keep Factor Xa Inhibitor reversal crystal clear: Apixaban, Rivaroxaban, and Edoxaban are direct Factor Xa inhibitors—Idarucizumab ONLY reverses Dabigatran (Factor IIa), Protamine ONLY reverses Heparin, and Vitamin K is too slow/ineffective; use Andexanet alfa (or 4-Factor PCC)!",
            "wrong": "Apixaban / Rivaroxaban + acute intracerebral hemorrhage on Head CT requires Holding Apixaban + STAT IV Andexanet alfa (or 4-Factor PCC) + Controlled BP lowering (<140 mmHg) + Neurosurgery.",
            "dangerous": "Continuing Apixaban or adding antiplatelets during intracerebral hemorrhage causes rapid hematoma expansion and fatal brain herniation.",
        },
        "outcomes_ne": {
            "optimal": "एपिक्साबान/रिभारोक्साबान-सम्बन्धित मस्तिष्क रक्तस्राव (डाइरेक्ट फ्याक्टर Xa इन्हिबिटर लिइरहँदा हेड सीटीमा इन्ट्रासेरेब्रल हेमोरेज) मा तुरुन्त एपिक्साबान रोकी IV एन्डेक्सानेट अल्फा (Andexanet alfa — वा उपलब्ध नभए 4-Factor PCC) दिने, सिस्टोलिक रक्तचाप नियन्त्रण (<१४० mmHg) गर्ने र आकस्मिक न्युरोसर्जरी परामर्श गर्नुपर्छ (इडारुसिजुम्याब र प्रोटामाइनले फ्याक्टर Xa इन्हिबिटर रोक्दैनन्)।",
            "interactionWarning": "इडारुसिजुम्याबले डाबिगाट्रान मात्र रोक्छ भने एन्डेक्सानेट अल्फा (वा 4F-PCC) ले एपिक्साबान र रिभारोक्साबान रोक्छ।",
            "wrong": "इडारुसिजुम्याब वा प्रोटामाइन दिनु या एपिक्साबान जारी राख्नु प्राणघातक हुन्छ।",
            "dangerous": "मस्तिष्क रक्तस्रावमा एपिक्साबान र एस्पिरिन/क्लोपिडोग्रेल दिँदा रगतको डल्लो फैलिएर ब्रेन हर्निएसनबाट मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Factor Xa Inhibitor (Apixaban / Rivaroxaban) Life-Threatening Bleeding Reversal (intracerebral hemorrhage or unstable GI bleed): (1) HOLD Apixaban/Rivaroxaban; (2) STAT IV Andexanet alfa (recombinant Factor Xa decoy protein) or 4-Factor Prothrombin Complex Concentrate (4F-PCC) (Idarucizumab & Protamine do NOT reverse Factor Xa inhibitors!); (3) Smooth SBP control (<140 mmHg in ICH) + Neurosurgery!",
        "pearl_ne": "फ्याक्टर Xa इन्हिबिटर (एपिक्साबान/रिभारोक्साबान) सम्बन्धी प्राणघातक रक्तस्राव (मस्तिष्क रक्तस्राव) मा तुरुन्त औषधि रोकी IV एन्डेक्सानेट अल्फा (Andexanet alfa) वा 4-Factor PCC दिनुपर्छ (इडारुसिजुम्याब र प्रोटामाइनले काम गर्दैनन्)।",
    },
    {
        "id": "heme_099",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "primary-cns-lymphoma-pcnsl-immunocompromised-ebv-single-ring-enhancing-methotrexate",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Prasad Thapa",
            "age": 38,
            "sex": "Male",
            "voicePitch": 0.98,
            "voiceRate": 0.98,
            "avatarSeed": "adult_male_4",
        },
        "vitals": {
            "temp": "37.4°C",
            "bp": "124/78 mmHg",
            "hr": "84 bpm",
            "allergies": ["None"],
            "history": [
                "38-year-old man with untreated HIV/AIDS (CD4 count 38 cells/uL) presenting with 3 weeks of progressive headaches, personality/behavioral changes, and left hemiparesis, with NEGATIVE Toxoplasma IgG serology",
                "Brain MRI with gadolinium shows a solitary, homogeneously/ring-enhancing deep periventricular corpus callosum mass crossing the midline ('butterfly' lesion), CSF PCR is strongly POSITIVE for Epstein-Barr Virus (EBV) DNA, and stereotactic brain biopsy (performed BEFORE steroids!) confirms CD20+ Diffuse Large B-Cell Primary CNS Lymphoma (PCNSL)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, I have HIV with a CD4 count of 38 and negative Toxoplasma antibodies, and after three weeks of headaches and left-sided weakness, brain MRI shows a single deep periventricular mass with positive EBV DNA in spinal fluid and Primary CNS Lymphoma on biopsy.",
        "dialogue_ne": "डाक्टर साब, HIV (CD4 ३८) र नेगेटिभ टोक्सोप्लाज्मा एन्टिबडी भएको मलाई तीन हप्तादेखि टाउको दुख्ने, व्यवहार परिवर्तन र देब्रे पाखुरा/खुट्टा कमजोर भई ब्रेन MRI मा पेरिभेन्ट्रिकुलर भागमा एकल गाँठो, CSF मा EBV DNA पोजेटिभ र बायोप्सीमा प्राइमरी CNS लिम्फोमा (PCNSL) पुष्टि भएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "High-Dose Intravenous Methotrexate-based CNS-penetrating Chemoimmunotherapy (High-dose IV Methotrexate + Rituximab +/- Cytarabine with Leucovorin rescue & urine alkalinization) + Antiretroviral Therapy (ART) initiation (AVOID routine surgical resection!)",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Neuro-Oncology & Infectious Disease management: High-dose IV Methotrexate with Leucovorin rescue + Rituximab (crosses blood-brain barrier; standard R-CHOP fails in PCNSL) alongside HIV Antiretroviral Therapy (ART)",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Perform radical craniotomy tumor resection and treat with standard systemic R-CHOP alone without high-dose Methotrexate",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Prescribe Oral Sulfamethoxazole-Trimethoprim alone and withhold HIV ART and chemotherapy",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold high-dose IV Methotrexate and HIV Antiretroviral Therapy while giving standard R-CHOP alone (standard CHOP cannot cross the blood-brain barrier, leading to rapid brain herniation & death)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Initiating High-Dose Intravenous Methotrexate-based CNS-penetrating chemoimmunotherapy (High-dose IV Methotrexate with Leucovorin rescue, IV hydration, and urinary alkalinization + Rituximab +/- Cytarabine—because standard CHOP agents like Doxorubicin and Vincristine do NOT cross the blood-brain barrier!) alongside HIV Antiretroviral Therapy (ART) without attempting destructive surgical resection achieves remission in Primary CNS Lymphoma (PCNSL).",
            "interactionWarning": "Master the HIV/AIDS (CD4 <100) Ring-Enhancing Brain Mass Board Algorithm: (1) Multiple subcortical/basal ganglia ring-enhancing lesions + Toxoplasma IgG+ -> Empiric Pyrimethamine + Sulfadiazine (or TMP-SMX) for 2 weeks; (2) Solitary deep periventricular/corpus callosum lesion + Toxoplasma IgG- + CSF EBV PCR+ (or fails 2 weeks of Toxoplasma therapy) -> Stereotactic biopsy (hold steroids before biopsy!) = Primary CNS Lymphoma -> High-Dose IV Methotrexate + Rituximab + ART!",
            "wrong": "HIV (CD4 <50) + Toxoplasma IgG- + solitary periventricular brain mass + CSF EBV PCR+ + CD20+ biopsy is Primary CNS Lymphoma (PCNSL)—treat with High-Dose IV Methotrexate (with Leucovorin rescue) + Rituximab + ART (NO radical surgical resection or standard CHOP alone!).",
            "dangerous": "Relying on standard CHOP (which fails to cross the blood-brain barrier) or withholding ART/Methotrexate leads to rapid cerebral edema and uncal herniation.",
        },
        "outcomes_ne": {
            "optimal": "प्राइमरी CNS लिम्फोमा (PCNSL — HIV/CD4 <५० र नेगेटिभ टोक्सोप्लाज्मा IgG: ब्रेन MRI मा एकल गहिरो पेरिभेन्ट्रिकुलर गाँठो, CSF मा EBV DNA पोजेटिभ र बायोप्सीमा CD20+ लिम्फोमा) मा रक्त-मस्तिष्क अवरोध (Blood-brain barrier) पार गर्ने उच्च-मात्राको IV मेथोट्रेक्सेट (ल्युकोभोरिन रेस्क्युसहित) + रिटुक्सिम्याब र HIV एन्टिरेट्रोभाइरल उपचार (ART) सुरु गर्नुपर्छ (मस्तिष्क ट्युमर काट्ने शल्यक्रिया वा साधारण CHOP ले काम गर्दैन)।",
            "interactionWarning": "मस्तिष्कमा धेरैवटा रिङ-इन्ह्यान्सिङ गाँठा र टोक्सोप्लाज्मा IgG पोजेटिभ भए पहिले टोक्सोप्लाज्मोसिसको उपचार गरिन्छ; एकल पेरिभेन्ट्रिकुलर गाँठो र CSF EBV पोजेटिभ भए PCNSL हुन्छ।",
            "wrong": "साधारण CHOP मात्र दिनु या शल्यक्रिया गर्नु गलत हो।",
            "dangerous": "उच्च-मात्राको IV मेथोट्रेक्सेट र ART नदिँदा ब्रेन हर्निएसन भई मृत्यु हुन्छ।",
        },
        "clinicalPearl": "Primary CNS Lymphoma (PCNSL: EBV-driven DLBCL in AIDS [CD4 <50] or transplant recipients -> solitary deep periventricular/corpus callosum enhancing lesion, Toxoplasma IgG negative, CSF EBV PCR positive; hold steroids before stereotactic biopsy!): High-Dose IV Methotrexate (with Leucovorin rescue) + Rituximab + HIV ART (NO surgical resection; standard CHOP does NOT cross the blood-brain barrier!).",
        "pearl_ne": "प्राइमरी CNS लिम्फोमा (PCNSL — AIDS CD4 <५० मा EBV द्वारा हुने मस्तिष्कको B-सेल लिम्फोमा: ब्रेन MRI मा एकल पेरिभेन्ट्रिकुलर गाँठो, नेगेटिभ टोक्सोप्लाज्मा IgG, पोजेटिभ CSF EBV PCR) को उपचार उच्च-मात्राको IV मेथोट्रेक्सेट (ल्युकोभोरिन रेस्क्युसहित) + रिटुक्सिम्याब र HIV ART हो।",
    },
    {
        "id": "heme_100",
        "specialty": "Hematology",
        "phase": 2,
        "conditionSlug": "chimeric-antigen-receptor-car-t-cytokine-release-syndrome-tocilizumab",
        "difficulty": "Hard",
        "patient": {
            "name": "Bishnu Maya Gurung",
            "age": 52,
            "sex": "Female",
            "voicePitch": 1.0,
            "voiceRate": 0.96,
            "avatarSeed": "senior_female_5",
        },
        "vitals": {
            "temp": "39.8°C",
            "bp": "82/46 mmHg",
            "hr": "134 bpm",
            "allergies": ["None"],
            "history": [
                "52-year-old woman with relapsed/refractory Diffuse Large B-Cell Lymphoma who received anti-CD19 Chimeric Antigen Receptor T-cell (CAR-T) infusion 4 days ago and now presents with high spiking fever (39.8°C), rigors, vasodilatory hypotension (82/46 mmHg) requiring norepinephrine vasopressor support, and hypoxemia (SpO2 88% on nasal cannula)",
                "Labs show markedly elevated Interleukin-6 (IL-6), CRP (21.5 mg/dL), and Ferritin (6,800 ng/mL) with negative blood cultures (Grade 3 CAR-T Cytokine Release Syndrome — CRS)",
                "No drug allergies",
            ],
        },
        "dialogue": "Doctor, four days after receiving anti-CD19 CAR-T cell therapy for my lymphoma, I developed a spiking fever of 39.8°C, low blood pressure of 82 over 46, and low oxygen of 88% with sky-high IL-6 and CRP.",
        "dialogue_ne": "डाक्टर साब, लिम्फोमाका लागि एन्टी-CD19 CAR-T सेल थेरापी लिएको चार दिनपछि मलाई ३९.८°C उच्च ज्वरो, रक्तचाप ८२/४६ कम र अक्सिजन ८८% झर्ने तथा रगतमा IL-6 र CRP अत्यधिक उच्च (CAR-T साइटोकाइन रिलिज सिन्ड्रोम — CRS) देखिएको छ।",
        "options": {
            "medications": [
                {
                    "id": "med_a",
                    "label": "Anti-Interleukin-6 Receptor Monoclonal Antibody: Intravenous Tocilizumab (8 mg/kg IV — first-line targeted antidote for CAR-T Cytokine Release Syndrome that reverses shock/fever without destroying engineered CAR-T cells!) + IV Dexamethasone (for Grade >=2–3 CRS or concurrent ICANS neurotoxicity) + Empiric sepsis antibiotics & ICU vasopressors",
                    "tier": "optimal",
                },
                {
                    "id": "med_b",
                    "label": "Emergent CAR-T toxicity management: Administer IV Tocilizumab (IL-6 receptor antagonist) + IV Dexamethasone (required when hypotension/hypoxia or neurotoxicity ICANS occurs) alongside IV fluids/norepinephrine and broad-spectrum neutropenic sepsis antibiotics",
                    "tier": "acceptable",
                },
                {
                    "id": "med_c",
                    "label": "Withhold Tocilizumab and corticosteroids completely and administer Oral Acetaminophen 500mg alone",
                    "tier": "wrong",
                },
                {
                    "id": "med_d",
                    "label": "Administer high-dose IV Cyclophosphamide + Antithymocyte Globulin (ATG) immediately to destroy all infused CAR-T cells as first-line step",
                    "tier": "wrong",
                },
                {
                    "id": "med_e",
                    "label": "Withhold IV Tocilizumab, Dexamethasone, vasopressors, and empiric antibiotics in Grade 3 CAR-T Cytokine Release Syndrome at BP 82/46 mmHg and SpO2 88% (causes refractory capillary-leak shock, ARDS & multiorgan death)",
                    "tier": "dangerous",
                },
            ],
            "correctFrequency": "Single stat dose",
            "correctMealTiming": "Regardless of meals",
            "correctDuration": "Ongoing / Refer to ER",
            "requiredWarnings": [
                "Seek emergency care if symptoms worsen",
                "Do not stop therapy without medical advice",
                "Rest the affected area and avoid heavy strain",
            ],
        },
        "outcomes": {
            "optimal": "Administering Intravenous Tocilizumab (8 mg/kg IV—an anti-Interleukin-6 receptor monoclonal antibody that rapidly reverses IL-6-driven fever, vasodilatory hypotension, and capillary-leak hypoxia without ablating the therapeutic anti-CD19 CAR-T cells!) together with IV Dexamethasone (indicated for Grade >=2–3 CRS or Immune Effector Cell-Associated Neurotoxicity Syndrome [ICANS], since Tocilizumab does not cross the blood-brain barrier!), ICU fluid/vasopressor support, and empiric broad-spectrum antibiotics saves life while preserving CAR-T remission.",
            "interactionWarning": "Master the two signature CAR-T Cell Therapy toxicities: (1) Cytokine Release Syndrome (CRS: Days 1–7 -> fever, hypotension, hypoxia, high IL-6/CRP/ferritin) -> 1st-line = IV Tocilizumab (anti-IL-6R) +/- IV Dexamethasone; (2) Immune Effector Cell-Associated Neurotoxicity Syndrome (ICANS: aphasia, dysgraphia, confusion, seizures, cerebral edema) -> 1st-line = High-dose IV Dexamethasone (Tocilizumab does NOT cross the blood-brain barrier and can raise free CNS IL-6!) + Levetiracetam seizure prophylaxis!",
            "wrong": "Recent CAR-T infusion (Days 1–7) + high fever (39.8°C) + vasodilatory hypotension (82/46) + hypoxia (SpO2 88%) + high IL-6/CRP is Grade 3 Cytokine Release Syndrome (CRS)—treat with IV Tocilizumab + IV Dexamethasone + Vasopressors/O2 + Empiric Antibiotics.",
            "dangerous": "Omitting Tocilizumab, corticosteroids, and hemodynamic support in Grade 3 CRS leads to fulminant distributive shock, ARDS, and death.",
        },
        "outcomes_ne": {
            "optimal": "CAR-T साइटोकाइन रिलिज सिन्ड्रोम (CRS — एन्टी-CD19 CAR-T थेरापीको १–७ दिनभित्र उच्च ज्वरो ३९.८°C, कम रक्तचाप ८२/४६, कम अक्सिजन ८८% र उच्च IL-6/CRP) मा तुरुन्त एन्टी-IL-6 रिसेप्टर एन्टिबडी IV टोसिलिजुम्याब (Tocilizumab ८ मि.ग्रा./केजी IV — जसले CAR-T कोष नष्ट नगरी साइटोकाइन स्टोर्म रोक्छ) + IV डेक्सामेथासोन, ICU भासोप्रेसर/अक्सिजन र एन्टिबायोटिक दिनुपर्छ (स्नायु लक्षण ICANS भएमा डेक्सामेथासोन मुख्य उपचार हो)।",
            "interactionWarning": "टोसिलिजुम्याब रगत-मस्तिष्क अवरोध (BBB) पार नगर्ने भएकाले CRS मा टोसिलिजुम्याब पहिलो रोजाइ हो भने स्नायु विषाक्तता (ICANS) मा उच्च-मात्राको डेक्सामेथासोन मुख्य उपचार हो।",
            "wrong": "प्यारासिटामोल मात्र दिनु या टोसिलिजुम्याब/स्टेरोइड नदिनु प्राणघातक हुन्छ।",
            "dangerous": "ग्रेड ३ CRS मा टोसिलिजुम्याब र डेक्सामेथासोन नदिँदा शक र ARDS बाट मृत्यु हुन्छ।",
        },
        "clinicalPearl": "CAR-T Cell Cytokine Release Syndrome (CRS: Days 1–7 after anti-CD19/BCMA CAR-T infusion -> massive T-cell/macrophage IL-6 release -> high fever, vasodilatory hypotension, capillary-leak hypoxia, high IL-6/CRP/ferritin): 1st-line = IV Tocilizumab (anti-IL-6 receptor) + IV Dexamethasone (for Grade >=2–3 or concurrent ICANS neurotoxicity, as Tocilizumab does NOT cross the blood-brain barrier!) + Vasopressors & Empiric Antibiotics!",
        "pearl_ne": "CAR-T साइटोकाइन रिलिज सिन्ड्रोम (CRS — CAR-T थेरापीपछि उच्च ज्वरो, कम रक्तचाप, कम अक्सिजन, उच्च IL-6/CRP) को पहिलो उपचार IV टोसिलिजुम्याब (anti-IL-6R) + IV डेक्सामेथासोन (ग्रेड >=२–३ वा स्नायु लक्षण ICANS भएमा) र ICU भासोप्रेसर/एन्टिबायोटिक हो।",
    },
]

def main() -> None:
    heme_cases = json.loads(HEME_PATH.read_text(encoding="utf-8"))

    all_cases = []
    for f in sorted(glob.glob(str(ROOT / "data" / "specialties" / "*.json"))):
        all_cases.extend(json.loads(Path(f).read_text(encoding="utf-8")))

    existing_ids = {c["id"] for c in all_cases}
    existing_slugs = {c["conditionSlug"] for c in all_cases}

    assert len(NEW_CASES) == 25, f"Expected 25 cases, got {len(NEW_CASES)}"
    expected_ids = [f"heme_{i:03d}" for i in range(76, 101)]
    actual_ids = [c["id"] for c in NEW_CASES]
    assert actual_ids == expected_ids, f"ID mismatch: {actual_ids}"

    seen_new_slugs = set()
    for c in NEW_CASES:
        assert c["id"] not in existing_ids, f"Duplicate ID: {c['id']}"
        slug = c["conditionSlug"]
        assert slug not in existing_slugs, f"Duplicate global slug: {slug}"
        assert slug not in seen_new_slugs, f"Duplicate slug in batch: {slug}"
        seen_new_slugs.add(slug)

        assert c["specialty"] == "Hematology"
        assert c["phase"] == 2
        opts = c["options"]
        meds = opts["medications"]
        assert len(meds) == 5, f"{c['id']} must have 5 meds"
        tiers = sorted(m["tier"] for m in meds)
        assert tiers == ["acceptable", "dangerous", "optimal", "wrong", "wrong"], (
            f"{c['id']} invalid tiers: {tiers}"
        )
        assert opts["correctFrequency"] in ALLOWED_FREQS, f"{c['id']} bad freq"
        assert opts["correctMealTiming"] in ALLOWED_MEALS, f"{c['id']} bad meal"
        assert opts["correctDuration"] in ALLOWED_DURS, f"{c['id']} bad dur"
        assert len(opts["requiredWarnings"]) >= 3, f"{c['id']} needs >=3 warnings"
        for w in opts["requiredWarnings"]:
            assert w in ALLOWED_P2_WARNS, f"{c['id']} bad Phase 2 warning: {w}"

    heme_cases.extend(NEW_CASES)
    HEME_PATH.write_text(
        json.dumps(heme_cases, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Successfully appended {len(NEW_CASES)} cases (heme_076..heme_100). Total Hematology cases: {len(heme_cases)}")

if __name__ == "__main__":
    main()
