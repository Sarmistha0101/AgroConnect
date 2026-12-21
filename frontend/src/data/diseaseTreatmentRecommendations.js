
const createRecommendation = (
  immediateActions,
  managementSteps,
  expertAdvice
) => ({
  immediateActions,
  managementSteps,
  chemicalTreatmentNote:
    'Do not apply pesticides based only on an AI prediction. Consult a local agricultural expert about approved products and follow the product label and local regulations.',
  expertAdvice
})

const healthyRecommendation = (crop) => ({
  immediateActions: [
    `No disease-specific treatment is indicated for the ${crop} healthy category.`,
    'Continue checking leaves, stems and fruits for unusual changes.'
  ],
  managementSteps: [
    'Maintain appropriate watering and soil drainage.',
    'Keep the growing area clean and monitor plants regularly.',
    'Use healthy planting material and maintain suitable plant spacing.'
  ],
  chemicalTreatmentNote:
    'Do not use pesticides as a preventive response to a healthy AI prediction.',
  expertAdvice:
    'If visible symptoms develop, seek an agricultural expert assessment.'
})

const diseaseTreatmentRecommendations = {
  // APPLE
  'Apple___Apple_scab': createRecommendation(
    ['Remove fallen infected leaves where practical.', 'Inspect leaves and fruits for olive-coloured spots.'],
    ['Improve airflow through appropriate pruning.', 'Avoid overhead watering where possible.', 'Remove infected plant debris.'],
    'Seek local advice if lesions spread to fruits or affect a large part of the tree.'
  ),

  'Apple___Black_rot': createRecommendation(
    ['Remove visibly affected fruits and dead infected branches.', 'Check nearby branches for cankers.'],
    ['Keep trees properly pruned.', 'Remove fallen and mummified fruits.', 'Avoid injuring branches during maintenance.'],
    'Ask an expert to confirm suspected branch cankers and recommend local management.'
  ),

  'Apple___Cedar_apple_rust': createRecommendation(
    ['Inspect leaves for orange or yellow spots.', 'Remove severely affected fallen leaves.'],
    ['Monitor nearby susceptible plants.', 'Maintain good orchard sanitation.', 'Seek locally suitable resistant varieties when replanting.'],
    'Consult an expert if symptoms are widespread or fruit development is affected.'
  ),

  'Apple___healthy': healthyRecommendation('Apple'),

  // BLUEBERRY
  'Blueberry___healthy': healthyRecommendation('Blueberry'),

  // CHERRY
  'Cherry_(including_sour)___Powdery_mildew': createRecommendation(
    ['Inspect young leaves and shoots for white powdery growth.', 'Remove badly affected plant material where practical.'],
    ['Improve airflow through suitable pruning.', 'Avoid excessive nitrogen fertilisation.', 'Monitor new growth regularly.'],
    'Seek expert confirmation if the infection continues spreading.'
  ),

  'Cherry_(including_sour)___healthy': healthyRecommendation('Cherry'),

  // CORN
  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': createRecommendation(
    ['Inspect leaves for rectangular grey or brown lesions.', 'Remove volunteer corn where practical.'],
    ['Rotate with non-host crops.', 'Manage crop residue appropriately.', 'Use locally recommended resistant hybrids.'],
    'Seek expert advice if lesions spread rapidly or affect a large portion of the crop.'
  ),

  'Corn_(maize)___Common_rust_': createRecommendation(
    ['Inspect leaves for raised rust-coloured pustules.', 'Monitor surrounding plants for similar symptoms.'],
    ['Grow locally recommended resistant hybrids.', 'Maintain balanced crop nutrition.', 'Monitor disease development during favourable weather.'],
    'Consult an expert if rust becomes widespread or appears early in crop development.'
  ),

  'Corn_(maize)___Northern_Leaf_Blight': createRecommendation(
    ['Inspect leaves for long, grey-green or brown lesions.', 'Record which parts of the field are affected.'],
    ['Use resistant hybrids where available.', 'Rotate crops.', 'Manage infected crop residue according to local recommendations.'],
    'Get an expert assessment if leaf damage increases across the field.'
  ),

  'Corn_(maize)___healthy': healthyRecommendation('Corn'),

  // GRAPE
  'Grape___Black_rot': createRecommendation(
    ['Remove visibly infected berries and clusters.', 'Collect infected fallen plant material.'],
    ['Maintain canopy airflow.', 'Prune appropriately.', 'Remove old infected fruit material and monitor vines regularly.'],
    'Seek expert advice if fruit clusters show expanding lesions or rot.'
  ),

  'Grape___Esca_(Black_Measles)': createRecommendation(
    ['Mark vines showing leaf or fruit symptoms.', 'Avoid unnecessary injuries to vine trunks.'],
    ['Use clean pruning practices.', 'Remove severely affected material based on local expert advice.', 'Monitor vines for recurring symptoms.'],
    'Consult a viticulture expert because trunk diseases can be difficult to confirm from leaf images.'
  ),

  'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': createRecommendation(
    ['Remove severely affected leaves where practical.', 'Inspect nearby vines for similar spots.'],
    ['Improve canopy ventilation.', 'Manage infected fallen leaves.', 'Avoid prolonged leaf wetness where practical.'],
    'Seek expert confirmation if leaf spotting spreads or causes substantial defoliation.'
  ),

  'Grape___healthy': healthyRecommendation('Grape'),

  // ORANGE
  'Orange___Haunglongbing_(Citrus_greening)': createRecommendation(
    ['Mark affected trees for inspection.', 'Check for uneven yellowing and abnormal fruit development.'],
    ['Monitor trees and nearby citrus plants for symptoms.', 'Use certified healthy planting material.', 'Manage the disease vector only through locally approved expert guidance.'],
    'Contact a local citrus or agricultural expert promptly. AI cannot confirm citrus greening, and suspected cases require proper diagnosis.'
  ),

  // PEACH
  'Peach___Bacterial_spot': createRecommendation(
    ['Inspect leaves and fruits for small dark lesions.', 'Remove badly affected fallen plant material.'],
    ['Use healthy planting material.', 'Maintain suitable tree spacing.', 'Avoid unnecessary leaf wetness and injuries.'],
    'Seek expert confirmation because bacterial symptoms can resemble other leaf diseases.'
  ),

  'Peach___healthy': healthyRecommendation('Peach'),

  // BELL PEPPER
  'Pepper,_bell___Bacterial_spot': createRecommendation(
    ['Inspect leaves and fruits for water-soaked or dark spots.', 'Remove severely affected plant material.'],
    ['Use clean seeds and healthy transplants.', 'Avoid handling plants when foliage is wet.', 'Rotate with non-host crops where practical.'],
    'Seek expert confirmation if symptoms spread to fruits or neighbouring plants.'
  ),

  'Pepper,_bell___healthy': healthyRecommendation('Bell Pepper'),

  // POTATO
  'Potato___Early_blight': createRecommendation(
    ['Inspect older leaves for brown spots with concentric rings.', 'Remove severely affected leaves where practical.'],
    ['Rotate crops.', 'Maintain balanced plant nutrition.', 'Avoid unnecessary leaf wetness.', 'Remove infected crop residue after harvest.'],
    'Consult an expert if symptoms progress quickly or tubers show damage.'
  ),

  'Potato___Late_blight': createRecommendation(
    ['Inspect leaves and stems for rapidly expanding dark lesions.', 'Avoid moving potentially infected plant material between fields.'],
    ['Remove infected plant material according to local guidance.', 'Use healthy certified seed tubers.', 'Monitor crops closely during cool, wet weather.'],
    'Seek urgent local agricultural advice because late blight can spread rapidly and threaten the crop.'
  ),

  'Potato___healthy': healthyRecommendation('Potato'),

  // RASPBERRY
  'Raspberry___healthy': healthyRecommendation('Raspberry'),

  // SOYBEAN
  'Soybean___healthy': healthyRecommendation('Soybean'),

  // SQUASH
  'Squash___Powdery_mildew': createRecommendation(
    ['Check leaves for white powdery patches.', 'Remove severely affected leaves where practical.'],
    ['Improve plant spacing and airflow.', 'Water near the soil rather than wetting foliage.', 'Monitor new leaves regularly.'],
    'Seek expert advice if the disease spreads across the crop.'
  ),

  // STRAWBERRY
  'Strawberry___Leaf_scorch': createRecommendation(
    ['Inspect leaves for reddish or purple spots.', 'Remove severely affected leaves and plant debris.'],
    ['Maintain suitable plant spacing.', 'Avoid excessive leaf wetness.', 'Use healthy planting material and rotate planting areas where practical.'],
    'Seek expert confirmation if leaf damage becomes widespread.'
  ),

  'Strawberry___healthy': healthyRecommendation('Strawberry'),

  // TOMATO
  'Tomato___Bacterial_spot': createRecommendation(
    ['Inspect leaves and fruits for small dark spots.', 'Remove severely affected plant material.'],
    ['Use clean seeds and healthy transplants.', 'Avoid handling plants when wet.', 'Rotate crops and maintain good field sanitation.'],
    'Seek expert confirmation if symptoms spread to fruits or multiple plants.'
  ),

  'Tomato___Early_blight': createRecommendation(
    ['Inspect lower leaves for dark spots with concentric rings.', 'Remove severely infected leaves carefully.', 'Collect infected plant debris away from healthy plants.'],
    ['Water near the base of plants.', 'Maintain adequate plant spacing.', 'Use mulch to reduce soil splashing.', 'Rotate with non-related crops where practical.'],
    'Seek confirmation if symptoms spread quickly or affect many plants.'
  ),

  'Tomato___Late_blight': createRecommendation(
    ['Inspect leaves and stems for rapidly spreading dark lesions.', 'Keep potentially infected plant material separate.'],
    ['Monitor plants frequently.', 'Avoid moving infected debris between growing areas.', 'Use healthy planting material and maintain field sanitation.'],
    'Seek urgent agricultural expert advice because late blight can progress rapidly.'
  ),

  'Tomato___Leaf_Mold': createRecommendation(
    ['Check older leaves for yellow patches and mould underneath.', 'Remove severely affected leaves.'],
    ['Improve ventilation.', 'Avoid overhead irrigation.', 'Reduce prolonged humidity around foliage.'],
    'Seek expert confirmation if the infection continues spreading.'
  ),

  'Tomato___Septoria_leaf_spot': createRecommendation(
    ['Inspect older leaves for small circular spots.', 'Remove affected lower leaves where practical.'],
    ['Remove infected debris.', 'Use mulch to limit soil splash.', 'Rotate crops and water near the soil.'],
    'Seek expert advice if defoliation becomes significant.'
  ),

  'Tomato___Spider_mites Two-spotted_spider_mite': createRecommendation(
    ['Inspect the undersides of leaves for tiny mites and fine webbing.', 'Check whether damage is concentrated in dry or dusty areas.'],
    ['Monitor plants regularly.', 'Reduce plant stress with appropriate watering.', 'Protect beneficial insects and seek expert advice on integrated pest management.'],
    'Ask an expert to confirm mite infestation and recommend locally suitable management.'
  ),

  'Tomato___Target_Spot': createRecommendation(
    ['Inspect leaves for circular brown lesions.', 'Remove severely affected leaves where practical.'],
    ['Improve airflow.', 'Avoid overhead watering.', 'Remove infected crop residue and rotate crops.'],
    'Seek expert confirmation if leaf damage spreads or fruits are affected.'
  ),

  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': createRecommendation(
    ['Mark plants showing leaf curling and yellowing.', 'Inspect nearby plants for similar symptoms.'],
    ['Use healthy planting material.', 'Monitor whitefly populations through locally recommended integrated pest management.', 'Remove infected plants only following local expert guidance.'],
    'Consult an agricultural expert to confirm suspected viral infection and appropriate vector management.'
  ),

  'Tomato___Tomato_mosaic_virus': createRecommendation(
    ['Mark plants with mottled or distorted leaves.', 'Avoid handling healthy plants after suspected infected plants.'],
    ['Clean tools appropriately.', 'Use certified healthy seeds.', 'Remove infected plant material according to expert advice.'],
    'Seek expert confirmation because viral symptoms can resemble nutritional problems.'
  ),

  'Tomato___healthy': healthyRecommendation('Tomato')
}

export default diseaseTreatmentRecommendations
