
const createHealthyGuidance = (crop) => ({
  title: `${crop} — Healthy`,
  symptoms: [
    'No disease symptoms are indicated by the AI prediction.',
    'Leaves generally retain normal color and appearance.'
  ],
  causes: [
    'The model classified the image as belonging to the healthy category.'
  ],
  prevention: [
    'Use healthy planting material.',
    'Maintain balanced irrigation and crop nutrition.',
    'Monitor plants regularly for unusual symptoms.',
    'Maintain field sanitation.'
  ],
  management: [
    'Continue normal crop care.',
    'Monitor new growth and nearby plants.',
    'Do not apply disease treatments without a confirmed need.'
  ]
})

const createDiseaseGuidance = (
  title,
  symptoms,
  causes,
  prevention,
  management
) => ({
  title,
  symptoms,
  causes,
  prevention,
  management
})

const diseaseInformation = {
  'Apple___Apple_scab': createDiseaseGuidance(
    'Apple Scab',
    [
      'Olive-green to dark spots on leaves.',
      'Dark, scabby lesions may develop on fruit.',
      'Severely affected leaves may yellow and fall.'
    ],
    [
      'Caused by the fungus Venturia inaequalis.',
      'Wet spring weather and prolonged leaf wetness favor infection.'
    ],
    [
      'Remove fallen infected leaves.',
      'Prune to improve canopy airflow.',
      'Use resistant varieties where suitable.'
    ],
    [
      'Monitor leaves and fruit during the growing season.',
      'Remove infected debris where practical.',
      'Consult a local horticultural expert about approved management options.'
    ]
  ),

  'Apple___Black_rot': createDiseaseGuidance(
    'Apple Black Rot',
    [
      'Circular leaf spots with reddish margins.',
      'Fruit may develop dark, sunken rot.',
      'Branches may develop cankers.'
    ],
    [
      'Associated with the fungus Diplodia seriata.',
      'Infected dead wood and mummified fruit can harbor the pathogen.'
    ],
    [
      'Remove mummified fruit and dead branches.',
      'Maintain orchard sanitation.',
      'Avoid leaving infected pruning material in the orchard.'
    ],
    [
      'Inspect fruit, branches and leaves.',
      'Prune affected wood appropriately.',
      'Seek expert advice for orchard-specific management.'
    ]
  ),

  'Apple___Cedar_apple_rust': createDiseaseGuidance(
    'Cedar Apple Rust',
    [
      'Bright yellow-orange spots on apple leaves.',
      'Orange lesions may appear on fruit.',
      'Leaf spots can develop dark structures later in the season.'
    ],
    [
      'Caused by Gymnosporangium fungi.',
      'The pathogen requires both apple and certain juniper or cedar hosts.'
    ],
    [
      'Choose resistant apple varieties where practical.',
      'Monitor nearby susceptible junipers.',
      'Maintain good orchard health.'
    ],
    [
      'Confirm the disease with an agricultural expert.',
      'Inspect both leaves and fruit.',
      'Follow locally appropriate orchard management guidance.'
    ]
  ),

  'Apple___healthy': createHealthyGuidance('Apple'),

  'Blueberry___healthy': createHealthyGuidance('Blueberry'),

  'Cherry_(including_sour)___Powdery_mildew': createDiseaseGuidance(
    'Cherry Powdery Mildew',
    [
      'White powdery growth on leaf surfaces.',
      'Leaves may curl or become distorted.',
      'Young shoots can show reduced growth.'
    ],
    [
      'Associated with the fungus Podosphaera clandestina.',
      'Humid conditions and dense canopy growth can favor infection.'
    ],
    [
      'Provide suitable spacing and airflow.',
      'Avoid excessive nitrogen fertilization.',
      'Monitor young leaves and shoots.'
    ],
    [
      'Inspect new growth regularly.',
      'Remove severely affected material where appropriate.',
      'Consult an expert about suitable management for the cherry variety.'
    ]
  ),

  'Cherry_(including_sour)___healthy': createHealthyGuidance('Cherry'),

  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': createDiseaseGuidance(
    'Corn Gray Leaf Spot',
    [
      'Long rectangular gray or tan lesions on leaves.',
      'Lesions often develop parallel to leaf veins.',
      'Severe infections can cause extensive leaf drying.'
    ],
    [
      'Caused by Cercospora species, commonly Cercospora zeae-maydis.',
      'Warm, humid weather and infected crop residue favor disease development.'
    ],
    [
      'Rotate crops where practical.',
      'Manage infected crop residue.',
      'Use resistant or tolerant hybrids where available.'
    ],
    [
      'Monitor lower leaves for developing lesions.',
      'Inspect the crop before symptoms spread.',
      'Ask an agricultural expert about locally suitable management.'
    ]
  ),

  'Corn_(maize)___Common_rust_': createDiseaseGuidance(
    'Corn Common Rust',
    [
      'Small reddish-brown powdery pustules on leaves.',
      'Pustules may appear on both leaf surfaces.',
      'Heavy infection can cause leaf yellowing.'
    ],
    [
      'Caused by the fungus Puccinia sorghi.',
      'Moderate temperatures and humid conditions can favor infection.'
    ],
    [
      'Grow resistant hybrids where available.',
      'Monitor crops during humid weather.',
      'Maintain good crop management.'
    ],
    [
      'Inspect leaves for rust pustules.',
      'Monitor disease development across the field.',
      'Seek expert advice if infection becomes widespread.'
    ]
  ),

  'Corn_(maize)___Northern_Leaf_Blight': createDiseaseGuidance(
    'Corn Northern Leaf Blight',
    [
      'Long elliptical or cigar-shaped gray-green lesions.',
      'Lesions can expand along leaf surfaces.',
      'Severe infection can cause premature leaf drying.'
    ],
    [
      'Caused by Exserohilum turcicum.',
      'Extended leaf wetness and humid conditions favor infection.'
    ],
    [
      'Use resistant hybrids where available.',
      'Rotate crops.',
      'Manage infected crop residues.'
    ],
    [
      'Monitor lower leaves for elongated lesions.',
      'Assess disease spread through the field.',
      'Consult an expert about suitable management practices.'
    ]
  ),

  'Corn_(maize)___healthy': createHealthyGuidance('Corn'),

  'Grape___Black_rot': createDiseaseGuidance(
    'Grape Black Rot',
    [
      'Brown circular leaf spots with dark margins.',
      'Fruit may develop brown lesions and shrivel.',
      'Infected berries can become hard and dark.'
    ],
    [
      'Caused by the fungus Phyllosticta ampelicida.',
      'Wet weather and infected mummified berries favor disease development.'
    ],
    [
      'Remove mummified berries.',
      'Prune vines to improve airflow.',
      'Maintain vineyard sanitation.'
    ],
    [
      'Inspect leaves and clusters regularly.',
      'Remove infected fruit where practical.',
      'Consult a viticulture expert for vineyard-specific guidance.'
    ]
  ),

  'Grape___Esca_(Black_Measles)': createDiseaseGuidance(
    'Grape Esca (Black Measles)',
    [
      'Tiger-stripe patterns may appear on leaves.',
      'Berries may develop small dark spots.',
      'Vines can show declining growth or sudden wilting.'
    ],
    [
      'Associated with a complex of wood-inhabiting fungi.',
      'Infection affects the woody tissues of grapevines.'
    ],
    [
      'Use healthy planting material.',
      'Protect pruning wounds using locally recommended practices.',
      'Remove severely affected vine material appropriately.'
    ],
    [
      'Inspect vines for leaf and wood symptoms.',
      'Seek specialist assessment before removing vines.',
      'Maintain records of affected plants.'
    ]
  ),

  'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': createDiseaseGuidance(
    'Grape Leaf Blight (Isariopsis Leaf Spot)',
    [
      'Brown or dark leaf spots.',
      'Spots can enlarge and cause leaf tissue to dry.',
      'Severe infection may lead to premature leaf drop.'
    ],
    [
      'Associated with Pseudocercospora vitis.',
      'Humid conditions and infected plant debris can contribute to infection.'
    ],
    [
      'Remove infected fallen leaves.',
      'Improve canopy ventilation.',
      'Avoid prolonged leaf wetness.'
    ],
    [
      'Monitor leaves for expanding lesions.',
      'Maintain vineyard sanitation.',
      'Consult a grape-production expert for further assessment.'
    ]
  ),

  'Grape___healthy': createHealthyGuidance('Grape'),

  'Orange___Haunglongbing_(Citrus_greening)': createDiseaseGuidance(
    'Citrus Greening (Huanglongbing / HLB)',
    [
      'Blotchy, asymmetric yellowing of leaves.',
      'Fruit may remain small or develop uneven coloration.',
      'Affected trees may show twig dieback and decline.'
    ],
    [
      'Associated with Candidatus Liberibacter bacteria.',
      'The disease is spread primarily by infected Asian citrus psyllids.'
    ],
    [
      'Use certified disease-free nursery plants.',
      'Monitor and manage psyllid populations through approved programs.',
      'Inspect orchards regularly.'
    ],
    [
      'Seek prompt diagnosis from a citrus specialist.',
      'Follow official local plant-health guidance.',
      'Do not move potentially infected planting material between areas.'
    ]
  ),

  'Peach___Bacterial_spot': createDiseaseGuidance(
    'Peach Bacterial Spot',
    [
      'Small dark water-soaked leaf spots.',
      'Spots may develop yellow halos.',
      'Fruit may show sunken lesions.'
    ],
    [
      'Caused by Xanthomonas arboricola pv. pruni.',
      'Rain splash and wet conditions can favor spread.'
    ],
    [
      'Use healthy nursery stock.',
      'Choose less susceptible varieties where suitable.',
      'Avoid unnecessary handling of wet plants.'
    ],
    [
      'Inspect leaves, shoots and fruit.',
      'Remove severely affected material where appropriate.',
      'Consult a fruit-crop specialist for management advice.'
    ]
  ),

  'Peach___healthy': createHealthyGuidance('Peach'),

  'Pepper,_bell___Bacterial_spot': createDiseaseGuidance(
    'Bell Pepper Bacterial Spot',
    [
      'Small water-soaked spots on leaves.',
      'Spots may become brown with yellow margins.',
      'Fruit may develop raised or scabby lesions.'
    ],
    [
      'Associated with Xanthomonas species.',
      'Infected seeds, transplants and splashing water can spread the pathogen.'
    ],
    [
      'Use certified disease-free seeds and transplants.',
      'Avoid working among wet plants.',
      'Maintain crop rotation and field sanitation.'
    ],
    [
      'Inspect leaves and fruit regularly.',
      'Remove severely affected plants where appropriate.',
      'Seek expert advice before choosing crop protection measures.'
    ]
  ),

  'Pepper,_bell___healthy': createHealthyGuidance('Bell Pepper'),

  'Potato___Early_blight': createDiseaseGuidance(
    'Potato Early Blight',
    [
      'Dark brown spots, often with concentric rings.',
      'Symptoms commonly begin on older leaves.',
      'Yellowing may develop around lesions.'
    ],
    [
      'Commonly caused by Alternaria solani.',
      'Warm conditions and plant stress can favor disease development.'
    ],
    [
      'Use healthy seed potatoes.',
      'Rotate crops.',
      'Maintain balanced crop nutrition.',
      'Remove infected plant debris.'
    ],
    [
      'Inspect older leaves for target-like spots.',
      'Maintain suitable irrigation and plant health.',
      'Consult a local expert about management options.'
    ]
  ),

  'Potato___Late_blight': createDiseaseGuidance(
    'Potato Late Blight',
    [
      'Irregular dark water-soaked leaf patches.',
      'White growth may appear on leaf undersides in humid conditions.',
      'Tubers may develop firm brown or reddish rot.'
    ],
    [
      'Caused by Phytophthora infestans.',
      'Cool, wet weather can support rapid disease development.'
    ],
    [
      'Use healthy certified seed potatoes.',
      'Monitor crops during cool, wet weather.',
      'Avoid leaving infected tubers or plants in the field.'
    ],
    [
      'Seek prompt expert assessment.',
      'Avoid moving infected plant material.',
      'Follow locally approved late-blight management recommendations.'
    ]
  ),

  'Potato___healthy': createHealthyGuidance('Potato'),

  'Raspberry___healthy': createHealthyGuidance('Raspberry'),

  'Soybean___healthy': createHealthyGuidance('Soybean'),

  'Squash___Powdery_mildew': createDiseaseGuidance(
    'Squash Powdery Mildew',
    [
      'White powder-like patches on leaf surfaces.',
      'Patches can spread across leaves.',
      'Affected leaves may yellow and dry.'
    ],
    [
      'Commonly associated with Podosphaera xanthii and related fungi.',
      'Dense foliage and favorable humidity can support disease development.'
    ],
    [
      'Provide adequate plant spacing.',
      'Grow resistant varieties where available.',
      'Monitor leaves regularly.'
    ],
    [
      'Remove severely affected leaves where practical.',
      'Improve airflow around plants.',
      'Consult an expert about locally suitable management.'
    ]
  ),

  'Strawberry___Leaf_scorch': createDiseaseGuidance(
    'Strawberry Leaf Scorch',
    [
      'Small dark purple or reddish spots on leaves.',
      'Spots may develop brown or scorched centers.',
      'Severe infection can cause leaves to dry.'
    ],
    [
      'Caused by the fungus Diplocarpon earlianum.',
      'Wet foliage and infected plant debris can contribute to disease development.'
    ],
    [
      'Use healthy planting material.',
      'Remove infected old leaves and debris.',
      'Provide adequate plant spacing.',
      'Avoid prolonged leaf wetness.'
    ],
    [
      'Inspect leaves for characteristic lesions.',
      'Remove severely affected foliage where appropriate.',
      'Seek strawberry-production advice for further management.'
    ]
  ),

  'Strawberry___healthy': createHealthyGuidance('Strawberry'),

  'Tomato___Bacterial_spot': createDiseaseGuidance(
    'Tomato Bacterial Spot',
    [
      'Small dark water-soaked leaf spots.',
      'Spots may develop yellow margins.',
      'Fruit can develop raised scabby lesions.'
    ],
    [
      'Associated with Xanthomonas species.',
      'Contaminated seed, transplants and splashing water can spread infection.'
    ],
    [
      'Use disease-free seeds and transplants.',
      'Avoid handling wet plants.',
      'Maintain crop rotation and sanitation.'
    ],
    [
      'Inspect leaves and fruit.',
      'Remove severely affected material where appropriate.',
      'Consult an agricultural expert for suitable management.'
    ]
  ),

  'Tomato___Early_blight': createDiseaseGuidance(
    'Tomato Early Blight',
    [
      'Dark brown leaf spots with concentric rings.',
      'Symptoms often begin on older leaves.',
      'Yellowing and leaf drop may occur.'
    ],
    [
      'Commonly associated with Alternaria solani.',
      'Warm, humid conditions and plant stress can favor disease development.'
    ],
    [
      'Rotate crops.',
      'Remove infected crop debris.',
      'Use healthy transplants.',
      'Avoid prolonged leaf wetness.'
    ],
    [
      'Inspect lower leaves regularly.',
      'Remove severely affected foliage where appropriate.',
      'Consult an expert about locally approved management options.'
    ]
  ),

  'Tomato___Late_blight': createDiseaseGuidance(
    'Tomato Late Blight',
    [
      'Irregular water-soaked dark leaf lesions.',
      'White growth may appear under humid conditions.',
      'Stems and fruit may develop dark lesions.'
    ],
    [
      'Caused by Phytophthora infestans.',
      'Cool and wet weather can favor rapid disease development.'
    ],
    [
      'Use healthy transplants.',
      'Monitor plants during cool, wet weather.',
      'Avoid prolonged leaf wetness.',
      'Remove infected crop debris appropriately.'
    ],
    [
      'Seek prompt expert assessment.',
      'Avoid moving infected plant material.',
      'Follow locally approved disease management guidance.'
    ]
  ),

  'Tomato___Leaf_Mold': createDiseaseGuidance(
    'Tomato Leaf Mold',
    [
      'Pale green or yellow patches on upper leaf surfaces.',
      'Olive-green to gray mold may appear underneath leaves.',
      'Severe infection can cause leaves to dry and fall.'
    ],
    [
      'Caused by Passalora fulva.',
      'High humidity and poor airflow favor disease development.'
    ],
    [
      'Improve greenhouse or field ventilation.',
      'Avoid excessive humidity.',
      'Use resistant varieties where available.'
    ],
    [
      'Inspect lower leaf surfaces.',
      'Remove severely affected foliage where appropriate.',
      'Improve airflow and seek expert advice.'
    ]
  ),

  'Tomato___Septoria_leaf_spot': createDiseaseGuidance(
    'Tomato Septoria Leaf Spot',
    [
      'Numerous small circular spots on leaves.',
      'Spots often have light centers and dark margins.',
      'Small dark fruiting bodies may appear within spots.'
    ],
    [
      'Caused by Septoria lycopersici.',
      'Rain splash and infected plant debris can spread the pathogen.'
    ],
    [
      'Rotate crops.',
      'Remove infected debris.',
      'Avoid overhead irrigation where practical.',
      'Use healthy transplants.'
    ],
    [
      'Inspect lower leaves for characteristic spots.',
      'Remove affected leaves when appropriate.',
      'Consult an expert for crop-specific recommendations.'
    ]
  ),

  'Tomato___Spider_mites Two-spotted_spider_mite': createDiseaseGuidance(
    'Tomato Two-Spotted Spider Mite',
    [
      'Fine pale stippling on leaves.',
      'Leaves may turn yellow or bronze.',
      'Fine webbing may appear during heavy infestations.'
    ],
    [
      'Caused by feeding of the two-spotted spider mite, Tetranychus urticae.',
      'Hot, dry conditions can favor rapid mite population growth.'
    ],
    [
      'Monitor leaf undersides regularly.',
      'Maintain appropriate irrigation and reduce plant stress.',
      'Conserve beneficial predatory mites and insects where possible.'
    ],
    [
      'Inspect plants with a hand lens if available.',
      'Confirm mites before choosing a control method.',
      'Ask an expert about suitable integrated pest management options.'
    ]
  ),

  'Tomato___Target_Spot': createDiseaseGuidance(
    'Tomato Target Spot',
    [
      'Brown circular leaf lesions with concentric rings.',
      'Spots may occur on stems and fruit.',
      'Severe infection can cause leaf loss.'
    ],
    [
      'Associated with the fungus Corynespora cassiicola.',
      'Warm, humid conditions and prolonged leaf wetness favor infection.'
    ],
    [
      'Improve plant spacing and airflow.',
      'Rotate crops where practical.',
      'Remove infected plant debris.',
      'Use healthy transplants.'
    ],
    [
      'Monitor leaves and fruit for expanding lesions.',
      'Remove heavily affected foliage where appropriate.',
      'Consult a crop specialist for management advice.'
    ]
  ),

  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': createDiseaseGuidance(
    'Tomato Yellow Leaf Curl Virus',
    [
      'Leaves curl upward and become smaller.',
      'Leaves may turn yellow around margins.',
      'Plants may become stunted with reduced fruit production.'
    ],
    [
      'Caused by tomato yellow leaf curl viruses.',
      'Spread mainly by infected whiteflies, especially Bemisia tabaci.'
    ],
    [
      'Use healthy seedlings.',
      'Monitor and manage whiteflies using integrated pest management.',
      'Remove infected plants where recommended.',
      'Use resistant varieties where suitable.'
    ],
    [
      'Check for whiteflies and characteristic leaf symptoms.',
      'Seek expert confirmation of viral infection.',
      'Follow local plant-health guidance.'
    ]
  ),

  'Tomato___Tomato_mosaic_virus': createDiseaseGuidance(
    'Tomato Mosaic Virus',
    [
      'Light and dark green mosaic patterns on leaves.',
      'Leaves may become distorted or narrowed.',
      'Fruit may show uneven ripening or discoloration.'
    ],
    [
      'Caused by Tomato mosaic virus.',
      'Can spread through contaminated hands, tools, seeds and plant contact.'
    ],
    [
      'Use certified virus-free seeds and seedlings.',
      'Clean tools and hands before handling plants.',
      'Remove infected plant debris.',
      'Avoid tobacco contamination when handling plants.'
    ],
    [
      'Seek confirmation from a plant-health expert.',
      'Avoid handling healthy plants after touching infected plants.',
      'Remove infected plants according to local recommendations.'
    ]
  ),

  'Tomato___healthy': createHealthyGuidance('Tomato')
}

export default diseaseInformation
