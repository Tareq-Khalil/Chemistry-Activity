export interface MoleculeData {
  id:string
  name:string
  formula:string
  category:'simple'|'organic'|'inorganic'
  elements:string[]
  atoms:number
  bonds:string
  geometry:string
  description:string
  color:string
  simplified:boolean
}

export const molecules:MoleculeData[]=[
  {id:'water',name:'Water',formula:'H₂O',category:'inorganic',elements:['H','O'],atoms:3,bonds:'2 × O–H',geometry:'Bent · 104.5°',description:'A polar molecule essential to life and many chemical processes.',color:'#43c6f5',simplified:true},
  {id:'carbon-dioxide',name:'Carbon dioxide',formula:'CO₂',category:'inorganic',elements:['C','O'],atoms:3,bonds:'2 × C=O',geometry:'Linear · 180°',description:'A linear molecule produced in respiration and combustion.',color:'#ffb86b',simplified:true},
  {id:'methane',name:'Methane',formula:'CH₄',category:'organic',elements:['C','H'],atoms:5,bonds:'4 × C–H',geometry:'Tetrahedral · 109.5°',description:'The simplest hydrocarbon and a major component of natural gas.',color:'#98a8c7',simplified:true},
  {id:'oxygen',name:'Oxygen',formula:'O₂',category:'inorganic',elements:['O'],atoms:2,bonds:'1 × O=O',geometry:'Linear',description:'A diatomic molecule that supports aerobic respiration and combustion.',color:'#ef6a5b',simplified:true},
  {id:'nitrogen',name:'Nitrogen',formula:'N₂',category:'inorganic',elements:['N'],atoms:2,bonds:'1 × N≡N',geometry:'Linear',description:'A diatomic molecule with a strong triple bond.',color:'#6f82a8',simplified:true},
  {id:'ammonia',name:'Ammonia',formula:'NH₃',category:'inorganic',elements:['N','H'],atoms:4,bonds:'3 × N–H',geometry:'Trigonal pyramidal',description:'A nitrogen hydride used widely in fertilizers and industry.',color:'#8b7cff',simplified:true},
  {id:'hydrogen-chloride',name:'Hydrogen chloride',formula:'HCl',category:'inorganic',elements:['H','Cl'],atoms:2,bonds:'1 × H–Cl',geometry:'Linear',description:'A polar diatomic hydrogen halide.',color:'#79d9a8',simplified:true},
  {id:'hydrogen-peroxide',name:'Hydrogen peroxide',formula:'H₂O₂',category:'inorganic',elements:['H','O'],atoms:4,bonds:'2 × O–H · 1 × O–O',geometry:'Non-planar',description:'A reactive peroxide used as an oxidizer and disinfectant.',color:'#43c6f5',simplified:true},
  {id:'ozone',name:'Ozone',formula:'O₃',category:'inorganic',elements:['O'],atoms:3,bonds:'Delocalized O–O',geometry:'Bent · about 117°',description:'An atmospheric allotrope of oxygen with delocalized bonding.',color:'#8b7cff',simplified:true},
  {id:'carbon-monoxide',name:'Carbon monoxide',formula:'CO',category:'inorganic',elements:['C','O'],atoms:2,bonds:'C≡O',geometry:'Linear',description:'A toxic diatomic molecule formed by incomplete combustion.',color:'#ef6a5b',simplified:true},
  {id:'sulfur-dioxide',name:'Sulfur dioxide',formula:'SO₂',category:'inorganic',elements:['S','O'],atoms:3,bonds:'Resonance S–O',geometry:'Bent',description:'A bent sulfur oxide associated with volcanic and industrial emissions.',color:'#ffb86b',simplified:true},
  {id:'sulfur-trioxide',name:'Sulfur trioxide',formula:'SO₃',category:'inorganic',elements:['S','O'],atoms:4,bonds:'Resonance S–O',geometry:'Trigonal planar',description:'A planar sulfur oxide that reacts strongly with water.',color:'#ef9b55',simplified:true},
  {id:'nitric-oxide',name:'Nitric oxide',formula:'NO',category:'inorganic',elements:['N','O'],atoms:2,bonds:'Radical N–O',geometry:'Linear',description:'A reactive nitrogen oxide and biological signaling molecule.',color:'#79d9a8',simplified:true},
  {id:'nitrogen-dioxide',name:'Nitrogen dioxide',formula:'NO₂',category:'inorganic',elements:['N','O'],atoms:3,bonds:'Resonance N–O',geometry:'Bent',description:'A bent nitrogen oxide with an unpaired electron.',color:'#a6b5d2',simplified:true},
  {id:'nitrous-oxide',name:'Nitrous oxide',formula:'N₂O',category:'inorganic',elements:['N','O'],atoms:3,bonds:'Linear N–N–O',geometry:'Linear',description:'A linear nitrogen oxide used in medicine and industry.',color:'#8b7cff',simplified:true},
  {id:'ethane',name:'Ethane',formula:'C₂H₆',category:'organic',elements:['C','H'],atoms:8,bonds:'1 × C–C · 6 × C–H',geometry:'Tetrahedral around carbon',description:'A two-carbon alkane with free rotation about its C–C bond.',color:'#98a8c7',simplified:true},
  {id:'ethene',name:'Ethene',formula:'C₂H₄',category:'organic',elements:['C','H'],atoms:6,bonds:'1 × C=C · 4 × C–H',geometry:'Trigonal planar',description:'The simplest alkene, with a planar double-bond region.',color:'#43c6f5',simplified:true},
  {id:'ethyne',name:'Ethyne',formula:'C₂H₂',category:'organic',elements:['C','H'],atoms:4,bonds:'1 × C≡C · 2 × C–H',geometry:'Linear',description:'The simplest alkyne, also known as acetylene.',color:'#79d9a8',simplified:true},
  {id:'benzene',name:'Benzene',formula:'C₆H₆',category:'organic',elements:['C','H'],atoms:12,bonds:'Delocalized aromatic ring',geometry:'Planar hexagonal',description:'An aromatic ring with delocalized π electrons.',color:'#ffb86b',simplified:true},
  {id:'methanol',name:'Methanol',formula:'CH₃OH',category:'organic',elements:['C','H','O'],atoms:6,bonds:'C–O · O–H · C–H',geometry:'Tetrahedral around carbon',description:'The simplest alcohol, containing a polar hydroxyl group.',color:'#43c6f5',simplified:true},
  {id:'ethanol',name:'Ethanol',formula:'C₂H₅OH',category:'organic',elements:['C','H','O'],atoms:9,bonds:'C–C · C–O · O–H',geometry:'Tetrahedral carbon centers',description:'A two-carbon alcohol commonly used as fuel and a solvent.',color:'#79d9a8',simplified:true},
  {id:'formaldehyde',name:'Formaldehyde',formula:'CH₂O',category:'organic',elements:['C','H','O'],atoms:4,bonds:'C=O · 2 × C–H',geometry:'Trigonal planar',description:'The simplest aldehyde, with a planar carbonyl center.',color:'#ef6a5b',simplified:true},
  {id:'acetone',name:'Acetone',formula:'C₃H₆O',category:'organic',elements:['C','H','O'],atoms:10,bonds:'C=O · C–C · C–H',geometry:'Trigonal planar carbonyl',description:'A simple ketone used as a common laboratory and household solvent.',color:'#8b7cff',simplified:true},
  {id:'acetic-acid',name:'Acetic acid',formula:'CH₃COOH',category:'organic',elements:['C','H','O'],atoms:8,bonds:'C–C · C=O · C–O · O–H',geometry:'Planar carboxyl group',description:'A carboxylic acid that gives vinegar its acidity.',color:'#ffb86b',simplified:true},
  {id:'glucose',name:'Glucose',formula:'C₆H₁₂O₆',category:'organic',elements:['C','H','O'],atoms:24,bonds:'C–C · C–O · C–H · O–H',geometry:'Ring and chain conformations',description:'A monosaccharide that is central to cellular energy metabolism.',color:'#79d9a8',simplified:true},
  {id:'hydrogen-cyanide',name:'Hydrogen cyanide',formula:'HCN',category:'inorganic',elements:['H','C','N'],atoms:3,bonds:'H–C≡N',geometry:'Linear',description:'A highly toxic linear molecule with a strong C≡N bond.',color:'#ef6a5b',simplified:true},
]
